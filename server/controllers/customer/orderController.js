const crypto = require("crypto");
const Razorpay = require("razorpay");
const Order = require("../../models/shared/orderModel");
const Product = require("../../models/shared/productModel");
const Cart = require("../../models/shared/cartModel");
const Cashfree = require("../../config/cashfreeConfig");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "dummy_key_id",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "dummy_key_secret"
});

const SHIPPING_FEE = 0;

const placeOrder = async (req, res) => {
  try {
    const { shippingAddress } = req.body;
    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.addressLine ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.pincode
    ) {
      return res.status(400).json({ success: false, message: "Poora shipping address bharo" });
    }

    const cart = await Cart.findOne({ customer: req.user.id });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart khaali hai" });
    }

    // revalidate stock & price from Product collection
    const items = [];
    for (const cartItem of cart.items) {
      const product = await Product.findById(cartItem.product);
      if (!product || !product.isActive) {
        return res.status(400).json({ success: false, message: `${cartItem.name} ab available nahi hai` });
      }
      const price = product.discountPrice > 0 ? product.discountPrice : product.price;
      items.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price,
        quantity: cartItem.quantity
      });
    }

    const itemsTotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const totalAmount = itemsTotal + SHIPPING_FEE;

    const order = await Order.create({
      customer: req.user.id,
      items,
      shippingAddress,
      itemsTotal,
      shippingFee: SHIPPING_FEE,
      totalAmount
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createPaymentOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, customer: req.user.id }).populate(
      "customer",
      "name email phone"
    );
    if (!order) {
      return res.status(404).json({ success: false, message: "Order nahi mila" });
    }
    if (order.paymentStatus === "paid") {
      return res.status(400).json({ success: false, message: "Order already paid hai" });
    }
    const customer = order.customer;
    const cfOrderId = `dstore_${order._id}_${Date.now()}`;
    const request = {
      order_amount: order.totalAmount,
      order_currency: "INR",
      order_id: cfOrderId,
      customer_details: {
        customer_id: String(customer._id),
        customer_name: customer.name,
        customer_email: customer.email,
        customer_phone: order.shippingAddress.phone || customer.phone || "9999999999"
      },
      order_meta: {
        return_url: `${process.env.CLIENT_URL}/decor-store/order-success?orderId=${order._id}&cf_order_id={order_id}`,
        notify_url: `${process.env.SERVER_URL}/api/payment/webhook`
      },
      order_note: `Payment for Decor Store order ${order.orderNumber}`
    };
    const response = await Cashfree.PGCreateOrder(request);
    order.cashfreeOrderId = cfOrderId;
    await order.save();
    res.json({ success: true, ...response.data });
  } catch (error) {
    console.error("Decor Store create order error:", error.response?.data || error.message);
    res.status(500).json({ success: false, message: error.response?.data?.message || error.message });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, customer: req.user.id });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order nahi mila" });
    }
    if (!order.cashfreeOrderId) {
      return res.status(400).json({ success: false, message: "Payment order create nahi hua tha" });
    }
    const response = await Cashfree.PGFetchOrder(order.cashfreeOrderId);
    const cfStatus = response.data.order_status;
    if (cfStatus === "PAID" && order.paymentStatus !== "paid") {
      order.paymentStatus = "paid";
      order.orderStatus = "confirmed";
      order.paidAt = new Date();
      await order.save();
      // clear cart after successful payment
      await Cart.findOneAndUpdate({ customer: req.user.id }, { items: [] });
      // reduce stock
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
      }
    }
    res.json({ success: true, cfStatus, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.response?.data?.message || error.message });
  }
};

const createRazorpayOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, customer: req.user.id });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order nahi mila" });
    }
    if (order.paymentStatus === "paid") {
      return res.status(400).json({ success: false, message: "Order already paid hai" });
    }
    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(order.totalAmount * 100),
      currency: "INR",
      receipt: `dstore_${order._id}`,
      notes: {
        orderId: String(order._id),
        orderNumber: order.orderNumber
      }
    });
    order.razorpayOrderId = rzpOrder.id;
    await order.save();
    res.json({
      success: true,
      orderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      orderNumber: order.orderNumber
    });
  } catch (error) {
    console.error("Decor Store razorpay create-order error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Saari payment details do" });
    }
    const order = await Order.findOne({ _id: req.params.id, customer: req.user.id });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order nahi mila" });
    }
    if (order.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({ success: false, message: "Order id mismatch" });
    }
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");
    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Invalid payment signature" });
    }
    order.paymentStatus = "paid";
    order.orderStatus = "confirmed";
    order.razorpayPaymentId = razorpay_payment_id;
    order.paidAt = new Date();
    await order.save();
    await Cart.findOneAndUpdate({ customer: req.user.id }, { items: [] });
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
    }
    res.json({ success: true, data: order });
  } catch (error) {
    console.error("Decor Store razorpay verify error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMyOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, customer: req.user.id });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order nahi mila" });
    }
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  placeOrder,
  createPaymentOrder,
  verifyPayment,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getMyOrders,
  getMyOrderById
};
