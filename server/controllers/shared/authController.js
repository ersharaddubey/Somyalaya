const User = require("../../models/shared/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });

const generateReferralCode = (name) => {
  const clean = name.replace(/\s+/g, '').toUpperCase().slice(0, 5);
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${clean}${random}`;
};

const register = async (req, res) => {
  try {
    const { name, email, password, phone, role, referralCode } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: "Name, email aur password zaroori hai" });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already registered hai" });

    const myReferralCode = generateReferralCode(name);
    
    let referredBy = null;
    if (referralCode) {
      const referrer = await User.findOne({ myReferralCode: referralCode });
      if (referrer) referredBy = referrer._id;
    }

    const user = await User.create({ 
      name, email, password, 
      phone: phone || "", 
      role: role || "customer",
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
            refereeRole: (role || 'customer').toUpperCase() 
          })
        });
      } catch(e) { console.log('Referral trigger failed:', e.message); }
    }

    res.status(201).json({ 
      _id: user._id, name: user.name, email: user.email, 
      phone: user.phone || "",
      role: user.role, myReferralCode: user.myReferralCode,
      token: generateToken(user._id) 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email aur password dalo" });
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Email ya password galat hai" });
    const isMatch = typeof user.matchPassword === "function"
      ? await user.matchPassword(password)
      : await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Email ya password galat hai" });
    res.json({ 
      _id: user._id, name: user.name, email: user.email, 
      phone: user.phone || "",
      role: user.role, myReferralCode: user.myReferralCode,
      token: generateToken(user._id) 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name: req.body.name, phone: req.body.phone, city: req.body.city, address: req.body.address, bio: req.body.bio },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: "User nahi mila" });
    res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, city: user.city, address: user.address, bio: user.bio });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { register, login, updateProfile };
