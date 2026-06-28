const express = require("express");
const router = express.Router();
const { register, login } = require("../../controllers/shared/authController");
const { protect } = require("../../middleware/authMiddleware");

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, async (req, res) => {
  res.json({ _id: req.user._id, name: req.user.name, email: req.user.email, phone: req.user.phone || "", role: req.user.role, avatar: req.user.avatar || "" });
});

module.exports = router;
