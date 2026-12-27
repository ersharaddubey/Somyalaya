const jwt = require("jsonwebtoken");
const User = require("../models/shared/userModel");

// Simple in-memory nonce store for basic replay protection (works on single instance)
const usedNonces = new Set();
const NONCE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Optional basic replay protection for non-GET requests
      if (req.method !== "GET" && !req.nonceChecked) {
        req.nonceChecked = true;
        const nonce = req.headers["x-request-nonce"];
        const timestamp = req.headers["x-request-timestamp"];

        if (nonce && timestamp) {
          const reqTime = parseInt(timestamp, 10);
          const now = Date.now();

          if (Math.abs(now - reqTime) > NONCE_TTL_MS) {
            return res.status(401).json({
              message: "Request expired (possible replay attack)"
            });
          }

          const nonceKey = `${decoded.id}:${nonce}`;
          if (usedNonces.has(nonceKey)) {
            return res.status(401).json({
              message: "Duplicate request detected (replay attack)"
            });
          }

          usedNonces.add(nonceKey);
          setTimeout(() => usedNonces.delete(nonceKey), NONCE_TTL_MS).unref();
        }
      }

      req.user = await User.findById(decoded.id).select("-password");
      if (req.user && req.user.isActive === false) {
        return res.status(403).json({ message: "Account is disabled" });
      }
      if (!req.user) {
        return res.status(401).json({ message: "User not found" });
      }

      next();
    } catch (err) {
      return res.status(401).json({
        message: "Token invalid or expired"
      });
    }
  } else {
    return res.status(401).json({
      message: "No token provided, please login"
    });
  }
};

const isCustomer = (req, res, next) => {
  if (req.user && req.user.role === "customer") return next();
  res.status(403).json({ message: "Only customers can access this resource" });
};

const isDesigner = (req, res, next) => {
  if (req.user && req.user.role === "designer") return next();
  res.status(403).json({ message: "Only designers can access this resource" });
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") return next();
  res.status(403).json({ message: "Only admin can access this resource" });
};

module.exports = {
  protect,
  isCustomer,
  isDesigner,
  isAdmin
};
