const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const Razorpay = require("razorpay");
const Invoice = require("../../models/customer/invoiceModel");
const {
  protect,
  isCustomer
} = require("../../middleware/authMiddleware");
const Cashfree = require("../../config/cashfreeConfig");
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'dummy_key_id',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_key_secret'
});
router.get("/invoices", protect, isCustomer, async (req, res) => {
  try {
    const customerInvoices = await Invoice.find({
      customer: req.user.id
    }).populate("designer", "name").sort({
      createdAt: -1
    });
    res.json(customerInvoices);
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});
router.get("/invoices/:id/download", protect, isCustomer, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      customer: req.user.id
    }).populate("customer", "name email").populate("designer", "name");
    if (!invoice) return res.status(404).json({
      message: "Invoice not found"
    });
    const invoiceContent = `INVOICE\nInvoice Number: ${invoice.invoiceNumber}\nDate: ${new Date(invoice.createdAt).toLocaleDateString()}\nStatus: ${invoice.status.toUpperCase()}\nCustomer: ${invoice.customer?.name}\nDesigner: ${invoice.designer?.name}\nProject: ${invoice.projectName}\n\nItems:\n${invoice.items.map(item => `- ${item.name}: INR ${item.price}`).join("\n")}\n\nTotal: INR ${invoice.amount}`;
    res.setHeader("Content-Type", "text/plain");
    res.setHeader("Content-Disposition", `attachment; filename=invoice-${invoice.invoiceNumber}.txt`);
    return res.send(invoiceContent);
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});
router.post("/invoices/:id/create-order", protect, isCustomer, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      customer: req.user.id
    }).populate("customer", "name email phone");
    if (!invoice) return res.status(404).json({
      error: "Invoice not found"
    });
    if (invoice.status === "paid") {
      return res.status(400).json({
        error: "Invoice already paid"
      });
    }
    const customer = invoice.customer;
    const cfOrderId = `inv_${invoice._id}_${Date.now()}`;
    const request = {
      order_amount: invoice.amount,
      order_currency: "INR",
      order_id: cfOrderId,
      customer_details: {
        customer_id: String(customer._id),
        customer_name: customer.name,
        customer_email: customer.email,
        customer_phone: customer.phone || "9999999999"
      },
      order_meta: {
        return_url: `${process.env.CLIENT_URL}/customer/invoices?order_id={order_id}`,
        notify_url: `${process.env.SERVER_URL}/api/payment/webhook`
      },
      order_note: `Payment for invoice ${invoice.invoiceNumber}`
    };
    const response = await Cashfree.PGCreateOrder(request);
    invoice.cashfreeOrderId = cfOrderId;
    await invoice.save();
    res.json(response.data);
  } catch (err) {
    console.error("Create order error:", err.response?.data || err.message);
    res.status(500).json({
      error: err.response?.data?.message || err.message
    });
  }
});
router.get("/invoices/verify/:orderId", protect, isCustomer, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      cashfreeOrderId: req.params.orderId,
      customer: req.user.id
    });
    if (!invoice) return res.status(404).json({
      error: "Invoice not found for this order"
    });
    const response = await Cashfree.PGFetchOrder(req.params.orderId);
    const cfStatus = response.data.order_status;
    if (cfStatus === "PAID" && invoice.status !== "paid") {
      invoice.status = "paid";
      invoice.paidAt = new Date();
      await invoice.save();
    }
    res.json({
      cfStatus,
      invoice
    });
  } catch (err) {
    console.error("Verify error:", err.response?.data || err.message);
    res.status(500).json({
      error: err.message
    });
  }
});
router.post("/invoices/:id/razorpay/create-order", protect, isCustomer, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      customer: req.user.id
    });
    if (!invoice) return res.status(404).json({
      error: "Invoice not found"
    });
    if (invoice.status === "paid") return res.status(400).json({
      error: "Invoice already paid"
    });
    const order = await razorpay.orders.create({
      amount: Math.round(invoice.amount * 100),
      currency: "INR",
      receipt: `inv_${invoice._id}`,
      notes: {
        invoiceId: String(invoice._id),
        invoiceNumber: invoice.invoiceNumber
      }
    });
    invoice.razorpayOrderId = order.id;
    await invoice.save();
    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      invoiceNumber: invoice.invoiceNumber
    });
  } catch (err) {
    console.error("Razorpay create order error:", err);
    res.status(500).json({
      error: err.message
    });
  }
});
router.post("/invoices/:id/razorpay/verify", protect, isCustomer, async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) return res.status(400).json({
      error: "Saari payment details do"
    });
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      customer: req.user.id
    });
    if (!invoice) return res.status(404).json({
      error: "Invoice not found"
    });
    if (invoice.razorpayOrderId !== razorpay_order_id) return res.status(400).json({
      error: "Order id mismatch"
    });
    const expectedSignature = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
    if (expectedSignature !== razorpay_signature) return res.status(400).json({
      error: "Invalid payment signature"
    });
    invoice.status = "paid";
    invoice.razorpayPaymentId = razorpay_payment_id;
    invoice.paidAt = new Date();
    await invoice.save();
    res.json({
      success: true,
      invoice
    });
  } catch (err) {
    console.error("Razorpay verify error:", err);
    res.status(500).json({
      error: err.message
    });
  }
});
router.get("/warranties", protect, isCustomer, async (req, res) => {
  try {
    const invoices = await Invoice.find({
      customer: req.user.id,
      status: {
        $in: ["paid", "partial", "unpaid"]
      }
    }).populate("designer", "name").sort({
      createdAt: -1
    });
    const parseDurationToMs = duration => {
      if (!duration) return null;
      const match = String(duration).trim().match(/^(\d+(?:\.\d+)?)\s*(day|week|month|year)s?$/i);
      if (!match) return null;
      const value = parseFloat(match[1]);
      const unit = match[2].toLowerCase();
      const MS = {
        day: 24 * 60 * 60 * 1000,
        week: 7 * 24 * 60 * 60 * 1000,
        month: 30 * 24 * 60 * 60 * 1000,
        year: 365 * 24 * 60 * 60 * 1000
      };
      return value * MS[unit];
    };
    const warranties = [];
    for (const inv of invoices) {
      const purchaseDate = inv.createdAt;
      for (const item of inv.items) {
        if (!item.warrantyDuration) continue;
        const durationMs = parseDurationToMs(item.warrantyDuration);
        const expiryDate = durationMs ? new Date(purchaseDate.getTime() + durationMs) : null;
        const isActive = expiryDate ? expiryDate.getTime() > Date.now() : null;
        warranties.push({
          itemId: item._id,
          itemName: item.name,
          price: item.price,
          warrantyDuration: item.warrantyDuration,
          purchaseDate,
          expiryDate,
          status: isActive === null ? "unknown" : isActive ? "active" : "expired",
          invoiceId: inv._id,
          invoiceNumber: inv.invoiceNumber,
          projectName: inv.projectName,
          designerName: inv.designer?.name || null
        });
      }
    }
    res.json(warranties);
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});
module.exports = router;
