const express = require("express");
const router = express.Router();
const { register, login, refreshAccessToken, logout, forgotPassword, resetPassword } = require("../../controllers/shared/authController");
const { protect } = require("../../middleware/authMiddleware");
const { passwordResetLimiter } = require("../../middleware/rateLimiter");

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refreshAccessToken);
router.post("/logout", protect, logout);
router.post("/forgot-password", passwordResetLimiter, forgotPassword);
router.post("/reset-password", passwordResetLimiter, resetPassword);
// send-otp / verify-otp — will add once the OTP feature is built

router.get("/me", protect, async (req, res) => {
  res.json({ _id: req.user._id, name: req.user.name, email: req.user.email, phone: req.user.phone || "", role: req.user.role, avatar: req.user.avatar || "" });
});

module.exports = router;