const express = require("express");
const router = express.Router();
const { protect, isAdmin } = require("../../middleware/authMiddleware");
const { getAllOrdersAdmin, updateOrderStatus } = require("../../controllers/admin/orderController");

router.get("/", protect, isAdmin, getAllOrdersAdmin);
router.patch("/:id/status", protect, isAdmin, updateOrderStatus);

module.exports = router;
