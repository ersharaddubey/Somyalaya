const jwt = require("jsonwebtoken");
const User = require("../models/shared/userModel");
const usedNonces = new Set();
const NONCE_TTL_MS = 5 * 60 * 1000;
let nonceIndexesPromise;
const ensureNonceIndexes = () => {
  if (!nonceIndexesPromise) {
    nonceIndexesPromise = RequestNonce.createIndexes().catch(err => {
      nonceIndexesPromise = null;
      throw err;
    });
  }
  return nonceIndexesPromise;
};
const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (req.method !== "GET") {
        const nonce = req.headers["x-request-nonce"];
        const timestamp = req.headers["x-request-timestamp"];
        if (nonce && timestamp) {
          const reqTime = parseInt(timestamp, 10);
          const now = Date.now();
          if (Math.abs(now - reqTime) > NONCE_TTL_MS) {
            return res.status(401).json({
              message: "Request expire ho gaya (replay attack detected)"
            });
          }
          const nonceKey = `${decoded.id}:${nonce}`;
          if (usedNonces.has(nonceKey)) {
            return res.status(401).json({
              message: "Duplicate request detected (replay attack)"
            });
          }
          usedNonces.add(nonceKey);
          setTimeout(() => usedNonces.delete(nonceKey), NONCE_TTL_MS);
        }
      }
      req.user = await User.findById(decoded.id).select("-password");
      if (!req.user) return res.status(401).json({
        message: "User nahi mila"
      });
      next();
    } catch (err) {
      return res.status(401).json({
        message: "Token invalid ya expire ho gaya"
      });
    }
  } else {
    return res.status(401).json({
      message: "Token nahi mila, login karo"
    });
  }
};
const isCustomer = (req, res, next) => {
  if (req.user && req.user.role === "customer") return next();
  res.status(403).json({
    message: "Sirf customers access kar sakte hain"
  });
};
const isDesigner = (req, res, next) => {
  if (req.user && req.user.role === "designer") return next();
  res.status(403).json({
    message: "Sirf designers access kar sakte hain"
  });
};
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") return next();
  res.status(403).json({
    message: "Sirf admin access kar sakta hai"
  });
};
module.exports = {
  protect,
  isCustomer,
  isDesigner,
  isAdmin
};
