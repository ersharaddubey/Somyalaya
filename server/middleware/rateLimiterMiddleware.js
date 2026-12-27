const rateLimit = require("express-rate-limit");
const {
  ipKeyGenerator
} = require("express-rate-limit");
const uploadLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false, message: { error: "Too many upload requests. Try again later." } });
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many attempts, please try again after 15 minutes"
  }
});
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many password reset requests. Try again after an hour."
  },
  keyGenerator: req => req.body?.email || ipKeyGenerator(req.ip)
});
const otpVerifyLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many OTP attempts. Please request a new OTP."
  },
  keyGenerator: req => req.body?.email || req.body?.phone || ipKeyGenerator(req.ip)
});
const otpRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many OTP requests. Please wait before requesting again."
  },
  keyGenerator: req => req.body?.email || req.body?.phone || ipKeyGenerator(req.ip)
});
const leadSubmissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests submitted. Please try again later."
  }
});
const imageSearchLimiter = rateLimit({ windowMs: 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false, message: { error: "Too many image requests." } });
const publicWriteLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 60, standardHeaders: true, legacyHeaders: false, message: { error: "Too many requests. Try again later." } });
module.exports = {
  publicWriteLimiter,
  imageSearchLimiter,
  authLimiter,
  uploadLimiter,
  passwordResetLimiter,
  otpVerifyLimiter,
  otpRequestLimiter,
  leadSubmissionLimiter
};
