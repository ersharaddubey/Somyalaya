const { handleRegistrationReferral } = require('../wallet/walletController');
const {
  logSecurityEvent
} = require("../../utils/securityLogger");
const User = require("../../models/shared/userModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const crypto2 = require("crypto");
const {
  sendResetEmail
} = require("../../config/email");
const generateAccessToken = id => jwt.sign({
  id
}, process.env.JWT_SECRET, {
  expiresIn: "15m"
});
const generateRefreshToken = id => {
  if (!process.env.JWT_REFRESH_SECRET) throw new Error("JWT_REFRESH_SECRET must be configured separately from JWT_SECRET");
  return jwt.sign({
  id
}, process.env.JWT_REFRESH_SECRET, {
  expiresIn: "30d"
  });
};
const generateReferralCode = name => {
  const clean = name.replace(/\s+/g, '').toUpperCase().slice(0, 5);
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${clean}${random}`;
};
const isValidEmail = email => {
  if (typeof email !== 'string') return false;
  if (email.length > 254) return false;
  const at = email.indexOf('@');
  if (at < 1) return false;
  if (at !== email.lastIndexOf('@')) return false;
  const domain = email.slice(at + 1);
  if (!domain || !domain.includes('.')) return false;
  return true;
};
const isValidPhone = phone => {
  if (typeof phone !== 'string') return false;
  if (phone.length > 15) return false;
  for (const ch of phone) {
    if (!'0123456789 +-'.includes(ch)) return false;
  }
  return true;
};
const isStrongPassword = password => {
  if (typeof password !== 'string') return false;
  if (password.length < 8) return false;
  let hasUpper = false,
    hasLower = false,
    hasDigit = false;
  for (const ch of password) {
    if (ch >= 'A' && ch <= 'Z') hasUpper = true;else if (ch >= 'a' && ch <= 'z') hasLower = true;else if (ch >= '0' && ch <= '9') hasDigit = true;
  }
  return hasUpper && hasLower && hasDigit;
};
// Only a hash is stored, so a database leak does not expose usable sessions.
const hashToken = t => crypto.createHash("sha256").update(String(t)).digest("hex");
const MAX_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000;
const issueTokens = async user => {
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken = hashToken(refreshToken);
  await user.save({
    validateBeforeSave: false
  });
  return {
    accessToken,
    refreshToken
  };
};
const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      role = "customer",
      referralCode
    } = req.body;
    const allowedRoles = ["customer", "designer"];
    if (role && !allowedRoles.includes(role)) return res.status(400).json({
      message: "Invalid role"
    });
    if (!name || !email || !password) return res.status(400).json({
      message: "Name, email aur password zaroori hai"
    });
    if (typeof name !== 'string' || name.length > 100) return res.status(400).json({
      message: "Invalid name"
    });
    if (!isValidEmail(email)) return res.status(400).json({
      message: "Valid email do"
    });
    if (typeof password !== 'string' || password.length > 128 || !isStrongPassword(password)) return res.status(400).json({
      message: "Password kam se kam 8 characters ka ho aur ismein ek uppercase, ek lowercase, aur ek number ho"
    });
    if (phone && !isValidPhone(phone)) return res.status(400).json({
      message: "Invalid phone number"
    });
    const exists = await User.findOne({
      email: email.toLowerCase().trim()
    });
    if (exists) return res.status(400).json({
      message: "Email already registered hai"
    });
    const myReferralCode = generateReferralCode(name);
    let referredBy = null;
    if (referralCode && typeof referralCode === 'string' && referralCode.length <= 20) {
      const referrer = await User.findOne({
        myReferralCode: referralCode.trim()
      });
      if (referrer) referredBy = referrer._id;
    }
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone ? phone.trim() : "",
      role: role || "customer",
      isApproved: role === "designer" ? false : undefined,
      myReferralCode,
      referredBy
    });
    const { accessToken, refreshToken } = await issueTokens(user);
    if (referredBy) {
      try {
        const sink = { status() { return this; }, json() { return this; } };
        await handleRegistrationReferral({ body: { referralCode: referralCode.trim(), refereeId: user._id, refereeRole: 'CUSTOMER' } }, sink);
      } catch (e) {
        console.log('Referral trigger failed:', e.message);
      }
    }
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      role: user.role,
      myReferralCode: user.myReferralCode,
      token: accessToken,
      refreshToken
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const login = async (req, res) => {
  try {
    const {
      email,
      password
    } = req.body;
    if (!email || !password) return res.status(400).json({
      message: "Email aur password dalo"
    });
    if (!isValidEmail(email)) return res.status(400).json({
      message: "Valid email do"
    });
    if (typeof password !== 'string' || password.length > 128) return res.status(400).json({
      message: "Invalid password"
    });
    const user = await User.findOne({
      email: email.toLowerCase().trim()
    }).select("+failedLoginAttempts +lockUntil");
    if (!user) return res.status(401).json({
      message: "Email ya password galat hai"
    });
    if (user.lockUntil && user.lockUntil > Date.now()) {
      const minutesLeft = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(423).json({
        message: `Bahut zyada galat attempts. ${minutesLeft} minute baad try karo.`
      });
    }
    const isMatch = typeof user.matchPassword === "function" ? await user.matchPassword(password) : await bcrypt.compare(password, user.password);
    if (!isMatch) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      logSecurityEvent("FAILED_LOGIN", {
        email: user.email,
        attempt: user.failedLoginAttempts,
        ip: req.ip
      });
      if (user.failedLoginAttempts >= MAX_ATTEMPTS) {
        user.lockUntil = Date.now() + LOCK_TIME;
        user.failedLoginAttempts = 0;
        logSecurityEvent("ACCOUNT_LOCKED", {
          email: user.email,
          ip: req.ip
        });
      }
      await user.save({
        validateBeforeSave: false
      });
      return res.status(401).json({
        message: "Email ya password galat hai"
      });
    }
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    // Saved by issueTokens; the pre-save hook hashes it with argon2id.
    if (!user.password.startsWith("$argon2")) user.password = password;
    const {
      accessToken,
      refreshToken
    } = await issueTokens(user);
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      role: user.role,
      myReferralCode: user.myReferralCode,
      token: accessToken,
      refreshToken
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const refreshAccessToken = async (req, res) => {
  try {
    const {
      refreshToken
    } = req.body;
    if (!refreshToken) return res.status(401).json({
      message: "Refresh token nahi mila"
    });
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (e) {
      return res.status(401).json({
        message: "Refresh token invalid ya expire ho gaya, dobara login karo"
      });
    }
    const user = await User.findById(decoded.id).select("+refreshToken");
    if (!user || user.isActive === false || user.refreshToken !== hashToken(refreshToken)) {
      return res.status(401).json({
        message: "Refresh token invalid hai, dobara login karo"
      });
    }
    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);
    user.refreshToken = hashToken(newRefreshToken);
    await user.save({
      validateBeforeSave: false
    });
    res.json({
      token: newAccessToken,
      refreshToken: newRefreshToken
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const logout = async (req, res) => {
  try {
    if (req.user) {
      req.user.refreshToken = null;
      await req.user.save({
        validateBeforeSave: false
      });
    }
    res.json({
      message: "Logout safal raha"
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const updateProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      city,
      address,
      bio
    } = req.body;
    if (phone && !isValidPhone(phone)) return res.status(400).json({
      message: "Invalid phone number"
    });
    const user = await User.findByIdAndUpdate(req.user._id, {
      name,
      phone,
      city,
      address,
      bio
    }, {
      new: true
    }).select("-password");
    if (!user) return res.status(404).json({
      message: "User nahi mila"
    });
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      city: user.city,
      address: user.address,
      bio: user.bio
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const forgotPassword = async (req, res) => {
  try {
    const {
      email
    } = req.body;
    if (!email || !isValidEmail(email)) return res.status(400).json({
      message: "Valid email do"
    });
    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });
    if (!user) return res.json({
      message: "Agar account exist karta hai, reset link email kar diya gaya hai"
    });
    const resetToken = crypto2.randomBytes(32).toString("hex");
    const hashedToken = crypto2.createHash("sha256").update(resetToken).digest("hex");
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
    await user.save({
      validateBeforeSave: false
    });
    try {
      await sendResetEmail(user.email, resetToken);
    } catch (emailErr) {
      console.error("Email send failed:", emailErr.message);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({
        validateBeforeSave: false
      });
      return res.status(500).json({
        message: "Email bhejne mein problem aayi, dobara try karo"
      });
    }
    res.json({
      message: "Agar account exist karta hai, reset link email kar diya gaya hai"
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
const resetPassword = async (req, res) => {
  try {
    const {
      token,
      password
    } = req.body;
    if (!token || !password || !isStrongPassword(password)) return res.status(400).json({
      message: "Token aur strong password (8+ chars, uppercase+lowercase+number) do"
    });
    const hashedToken = crypto2.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: {
        $gt: Date.now()
      }
    });
    if (!user) return res.status(400).json({
      message: "Token invalid ya expire ho gaya"
    });
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    user.refreshToken = null;
    await user.save();
    res.json({
      message: "Password reset ho gaya, dobara login karo"
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
module.exports = {
  register,
  login,
  updateProfile,
  refreshAccessToken,
  logout,
  forgotPassword,
  resetPassword
};
