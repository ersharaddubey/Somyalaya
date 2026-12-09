const jwt = require("jsonwebtoken");
const User = require("../models/shared/userModel");
const RequestNonce = require("../models/shared/requestNonceModel");
const NONCE_TTL_MS = 5 * 60 * 1000;
const protect = async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  if (!authorization.startsWith("Bearer ")) return res.status(401).json({ message: "Token nahi mila, login karo" });
  let decoded;
  try { decoded = jwt.verify(authorization.slice(7), process.env.JWT_SECRET); }
  catch (err) { return res.status(401).json({ message: "Token invalid ya expire ho gaya" }); }
  try {
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user || req.user.isActive === false) return res.status(401).json({ message: "User nahi mila ya account inactive hai" });
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      const nonce = req.headers["x-request-nonce"], timestamp = req.headers["x-request-timestamp"];
      if (typeof nonce !== "string" || !/^[A-Za-z0-9._:-]{16,128}$/.test(nonce) || typeof timestamp !== "string" || !/^\d{10,16}$/.test(timestamp))
        return res.status(400).json({ message: "Secure request nonce aur timestamp zaroori hain" });
      const requestTime = Number(timestamp), now = Date.now();
      if (!Number.isSafeInteger(requestTime) || Math.abs(now - requestTime) > NONCE_TTL_MS)
        return res.status(401).json({ message: "Request expire ho gaya (replay attack detected)" });
      try { await RequestNonce.create({ userId: req.user._id, nonce, expiresAt: new Date(now + NONCE_TTL_MS) }); }
      catch (err) {
        if (err.code === 11000) return res.status(409).json({ message: "Duplicate request detected (replay attack)" });
        console.error("Request nonce store failed:", err.message);
        return res.status(503).json({ message: "Secure request validation temporarily unavailable" });
      }
    }
    return next();
  } catch (err) { console.error("Authentication lookup failed:", err.message); return res.status(503).json({ message: "Authentication service temporarily unavailable" }); }
};
const isCustomer = (req, res, next) => req.user?.role === "customer" ? next() : res.status(403).json({ message: "Sirf customers access kar sakte hain" });
const isDesigner = (req, res, next) => req.user?.role === "designer" ? next() : res.status(403).json({ message: "Sirf designers access kar sakte hain" });
const isAdmin = (req, res, next) => req.user?.role === "admin" ? next() : res.status(403).json({ message: "Sirf admin access kar sakta hai" });
module.exports = { protect, isCustomer, isDesigner, isAdmin };
