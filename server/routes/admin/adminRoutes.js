const express = require("express");
const router = express.Router();
const {
  protect,
  isAdmin
} = require("../../middleware/authMiddleware");
const {
  getDashboard,
  getAllUsers,
  getAllDesigners,
  getWalletOverview,
  assignLeadToDesigner
} = require("../../controllers/admin/adminController");
router.get("/dashboard", protect, isAdmin, getDashboard);
router.get("/users", protect, isAdmin, getAllUsers);
router.get("/wallets", protect, isAdmin, getWalletOverview);
router.get("/designers", protect, isAdmin, getAllDesigners);
router.patch("/leads/:leadId/assign", protect, isAdmin, assignLeadToDesigner);
module.exports = router;
