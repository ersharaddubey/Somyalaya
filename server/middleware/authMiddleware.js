const jwt = require("jsonwebtoken");
const User = require("../models/shared/User");

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select("-password");
      if (!req.user) return res.status(401).json({ message: "User nahi mila" });
      next();
    } catch (err) {
      return res.status(401).json({ message: "Token invalid ya expire ho gaya" });
    }
  } else {
    return res.status(401).json({ message: "Token nahi mila, login karo" });
  }
};

const isCustomer = (req, res, next) => {
  if (req.user && req.user.role === "customer") return next();
  res.status(403).json({ message: "Sirf customers access kar sakte hain" });
};

const isDesigner = (req, res, next) => {
  if (req.user && req.user.role === "designer") return next();
  res.status(403).json({ message: "Sirf designers access kar sakte hain" });
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") return next();
  res.status(403).json({ message: "Sirf admin access kar sakta hai" });
};

module.exports = { protect, isCustomer, isDesigner, isAdmin };
