const express = require("express");
const router = express.Router();
const { protect, isCustomer } = require("../../middleware/authMiddleware");
const {
  placeOrder,
  createPaymentOrder,
  verifyPayment,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getMyOrders,
  getMyOrderById
} = require("../../controllers/customer/orderController");

router.post("/", protect, isCustomer, placeOrder);
router.get("/", protect, isCustomer, getMyOrders);
router.get("/:id", protect, isCustomer, getMyOrderById);
router.post("/:id/create-payment", protect, isCustomer, createPaymentOrder);
router.get("/:id/verify", protect, isCustomer, verifyPayment);
router.post("/:id/razorpay/create-order", protect, isCustomer, createRazorpayOrder);
router.post("/:id/razorpay/verify", protect, isCustomer, verifyRazorpayPayment);

module.exports = router;
