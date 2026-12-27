const paginate = require('../../utils/paginate');
const Order = require("../../models/shared/orderModel");

const getAllOrdersAdmin = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status && status !== "ALL") query.orderStatus = status;
    const orders = await paginate(req, res, Order.find(query).populate("customer", "name email phone").sort({ createdAt: -1 }));
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const allowed = ["placed", "confirmed", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(orderStatus)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }
    const order = await Order.findByIdAndUpdate(req.params.id, { orderStatus }, { new: true });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order nahi mila" });
    }
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllOrdersAdmin,
  updateOrderStatus
};
