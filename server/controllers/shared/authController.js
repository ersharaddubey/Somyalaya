const User = require("../../models/shared/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

// Access token — short lived
const generateAccessToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "15m" });

// Refresh token — long lived, alag secret use karo (fallback JWT_SECRET agar nahi set hai)
const generateRefreshToken = (id) =>
  jwt.sign({ id }, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, { expiresIn: "30d" });

const generateReferralCode = (name) => {
  const clean = name.replace(/\s+/g, '').toUpperCase().slice(0, 5);
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${clean}${random}`;
};

// FIX ReDoS: Simple whitelist validators — no regex backtracking
const isValidEmail = (email) => {
  if (typeof email !== 'string') return false;
  if (email.length > 254) return false;          // RFC 5321 max
  const at = email.indexOf('@');
  if (at < 1) return false;                      // @ must exist and not be first char
  if (at !== email.lastIndexOf('@')) return false; // only one @
  const domain = email.slice(at + 1);
  if (!domain || !domain.includes('.')) return false;
  return true;
};

const isValidPhone = (phone) => {
  if (typeof phone !== 'string') return false;
  if (phone.length > 15) return false;
  // sirf digits, spaces, +, - allowed — simple char check, no regex
  for (const ch of phone) {
    if (!'0123456789 +-'.includes(ch)) return false;
  }
  return true;
};

// Common response builder — access + refresh token issue karta hai
const issueTokens = async (user) => {
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });
  return { accessToken, refreshToken };
};

const register = async (req, res) => {
  try {
    // FIX: role field body se bilkul nahi lenge
    const { name, email, password, phone, referralCode } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "Name, email aur password zaroori hai" });

    if (typeof name !== 'string' || name.length > 100)
      return res.status(400).json({ message: "Invalid name" });

    if (!isValidEmail(email))
      return res.status(400).json({ message: "Valid email do" });

    if (typeof password !== 'string' || password.length < 6 || password.length > 128)
      return res.status(400).json({ message: "Password 6-128 characters ka hona chahiye" });

    if (phone && !isValidPhone(phone))
      return res.status(400).json({ message: "Invalid phone number" });

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) return res.status(400).json({ message: "Email already registered hai" });

    const myReferralCode = generateReferralCode(name);

    let referredBy = null;
    if (referralCode && typeof referralCode === 'string' && referralCode.length <= 20) {
      const referrer = await User.findOne({ myReferralCode: referralCode.trim() });
      if (referrer) referredBy = referrer._id;
    }

    // FIX: role hardcode "customer"
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone ? phone.trim() : "",
      role: "customer",
      myReferralCode,
      referredBy
    });

    if (referredBy) {
      try {
        const fetch = require('node-fetch');
        await fetch(`http://localhost:5001/api/customer/wallet/register-referral`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            referralCode,
            refereeId: user._id,
            refereeRole: 'CUSTOMER'
          })
        });
      } catch(e) { console.log('Referral trigger failed:', e.message); }
    }

    const { accessToken, refreshToken } = await issueTokens(user);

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
    res.status(500).json({ message: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Email aur password dalo" });

    if (!isValidEmail(email))
      return res.status(400).json({ message: "Valid email do" });

    if (typeof password !== 'string' || password.length > 128)
      return res.status(400).json({ message: "Invalid password" });

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Same message for user-not-found and wrong password (user enumeration prevent)
    if (!user) return res.status(401).json({ message: "Email ya password galat hai" });

    const isMatch = typeof user.matchPassword === "function"
      ? await user.matchPassword(password)
      : await bcrypt.compare(password, user.password);

    if (!isMatch) return res.status(401).json({ message: "Email ya password galat hai" });

    const { accessToken, refreshToken } = await issueTokens(user);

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
    res.status(500).json({ message: err.message });
  }
};

// Naya endpoint — access token refresh karne ke liye
const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ message: "Refresh token nahi mila" });

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ message: "Refresh token invalid ya expire ho gaya, dobara login karo" });
    }

    const user = await User.findById(decoded.id).select("+refreshToken");
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ message: "Refresh token invalid hai, dobara login karo" });
    }

    const newAccessToken = generateAccessToken(user._id);
    res.json({ token: newAccessToken });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Logout — refresh token invalidate karo
const logout = async (req, res) => {
  try {
    if (req.user) {
      req.user.refreshToken = null;
      await req.user.save({ validateBeforeSave: false });
    }
    res.json({ message: "Logout safal raha" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    // Sirf safe fields — role, email, password kabhi nahi
    const { name, phone, city, address, bio } = req.body;

    if (phone && !isValidPhone(phone))
      return res.status(400).json({ message: "Invalid phone number" });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, city, address, bio },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User nahi mila" });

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
    res.status(500).json({ message: err.message });
  }
};

module.exports = { register, login, updateProfile, refreshAccessToken, logout };