const express = require("express");
const router = express.Router();
const { protect, isCustomer } = require("../../middleware/authMiddleware");
const { getCart, addToCart, updateCartItem, removeCartItem, clearCart } = require("../../controllers/customer/cartController");

router.get("/", protect, isCustomer, getCart);
router.post("/add", protect, isCustomer, addToCart);
router.patch("/item/:productId", protect, isCustomer, updateCartItem);
router.delete("/item/:productId", protect, isCustomer, removeCartItem);
router.delete("/clear", protect, isCustomer, clearCart);

module.exports = router;
