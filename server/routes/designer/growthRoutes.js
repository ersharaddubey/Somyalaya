// Verification, inquiries, reviews, analytics, city pages and regional gallery.
const router = require("express").Router();
const mongoose = require("mongoose");
const rateLimit = require("express-rate-limit");
const User = require("../../models/shared/userModel");
const Lead = require("../../models/shared/leadGenerationModel");
const Review = require("../../models/shared/reviewModel");
const Project = require("../../models/shared/projectModel");
const Stat = require("../../models/shared/designerStatModel");
const { protect, isAdmin, isDesigner, isCustomer } = require("../../middleware/authMiddleware");
const { leadSubmissionLimiter } = require("../../middleware/rateLimiterMiddleware");

const { publicCache } = require("../../middleware/cacheMiddleware");

const viewLimiter = rateLimit({ windowMs: 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false });
const CITY_ALIASES = { gurugram: ["gurugram", "gurgaon"], bengaluru: ["bengaluru", "bangalore"], mumbai: ["mumbai", "bombay"], kolkata: ["kolkata", "calcutta"], chennai: ["chennai", "madras"], delhi: ["delhi", "new delhi"], sonipat: ["sonipat", "sonepat"] };

const wrap = fn => async (req, res) => {
  try { await fn(req, res); } catch (err) {
    console.error("Growth route error:", err);
    res.status(500).json({ message: "Something went wrong" });
  }
};
const findDesigner = async id => mongoose.isValidObjectId(id)
  ? User.findOne({ _id: id, role: "designer", isActive: true, isApproved: { $ne: false } }).select("_id city")
  : null;
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

router.post("/designers/:id/view", viewLimiter, wrap(async (req, res) => {
  const d = await findDesigner(req.params.id);
  if (!d) return res.status(404).json({ message: "Designer not found" });
  await Stat.updateOne({ designer: d._id, day: new Date().toISOString().slice(0, 10) }, { $inc: { views: 1 } }, { upsert: true });
  res.status(204).end();
}));

router.post("/designers/:id/inquiry", leadSubmissionLimiter, wrap(async (req, res) => {
  const d = await findDesigner(req.params.id);
  if (!d) return res.status(404).json({ message: "Designer not found" });
  const name = str(req.body.name, 80), phone = str(req.body.phone, 20);
  if (!name || !/^\+?[\d\s-]{10,15}$/.test(phone)) return res.status(400).json({ message: "Enter your name and a valid phone number" });
  await Lead.create({
    name, phone, email: str(req.body.email, 120), message: str(req.body.message, 1000),
    city: str(req.body.city, 60), source: "Designer profile", type: "consultation",
    assignedDesigner: d._id, assignedAt: new Date(), status: "assigned"
  });
  res.status(201).json({ success: true });
}));

router.get("/designers/:id/reviews", publicCache(60), wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid ID" });
  const match = { designer: new mongoose.Types.ObjectId(req.params.id), status: "approved" };
  const [reviews, [summary]] = await Promise.all([
    Review.find(match).sort({ createdAt: -1 }).limit(20).populate("customer", "name").select("rating text createdAt customer"),
    Review.aggregate([{ $match: match }, { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } }])
  ]);
  res.json({
    average: summary ? Number(summary.average.toFixed(1)) : 0,
    count: summary?.count || 0,
    reviews: reviews.map(r => ({ _id: r._id, rating: r.rating, text: r.text, createdAt: r.createdAt, name: r.customer?.name || "Customer" }))
  });
}));

router.post("/designers/:id/reviews", protect, isCustomer, wrap(async (req, res) => {
  const d = await findDesigner(req.params.id);
  if (!d) return res.status(404).json({ message: "Designer not found" });
  const rating = Number(req.body.rating), text = str(req.body.text, 1000);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || text.length < 10)
    return res.status(400).json({ message: "Choose 1 to 5 stars and write at least 10 characters" });
  if (!await Project.exists({ designer: d._id, customer: req.user._id, status: "completed" }))
    return res.status(403).json({ message: "You can review after your project with this designer is completed" });
  // One review per customer per designer; an edit goes back to moderation.
  await Review.findOneAndUpdate({ designer: d._id, customer: req.user._id }, { rating, text, status: "pending" }, { upsert: true, runValidators: true });
  res.status(201).json({ message: "Review sent. It will appear after approval." });
}));

router.get("/analytics", protect, isDesigner, wrap(async (req, res) => {
  const designer = req.user._id;
  const since = new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10);
  const [days, inquiries, reviews] = await Promise.all([
    Stat.find({ designer, day: { $gte: since } }).sort({ day: 1 }).select("day views -_id").lean(),
    Lead.countDocuments({ assignedDesigner: designer, createdAt: { $gte: new Date(since) } }),
    Review.find({ designer, status: "approved" }).select("rating").lean()
  ]);
  res.json({
    days, inquiries,
    views: days.reduce((n, d) => n + d.views, 0),
    reviews: reviews.length,
    rating: reviews.length ? Number((reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1)) : 0
  });
}));

router.get("/cities/:city", publicCache(60), wrap(async (req, res) => {
  const slug = req.params.city.toLowerCase();
  if (!/^[a-z-]{2,40}$/.test(slug)) return res.status(400).json({ message: "Invalid city" });
  const names = CITY_ALIASES[slug] || [slug.replace(/-/g, " ")];
  res.json(await User.find({ role: "designer", isActive: true, isApproved: { $ne: false }, city: { $regex: `^\\s*(${names.join("|")})\\s*$`, $options: "i" } })
    .sort({ isVerified: -1, createdAt: -1 }).limit(60).select("name city headline specialization experience isVerified"));
}));

router.get("/gallery", publicCache(60), wrap(async (req, res) => {
  const region = str(req.query.region, 30);
  res.json(await User.aggregate([
    { $match: { role: "designer", isActive: true, isApproved: { $ne: false } } },
    { $unwind: "$portfolio" },
    { $match: { "portfolio.region": region || { $nin: ["", null] } } },
    { $limit: 60 },
    { $project: { _id: "$portfolio._id", designerId: "$_id", designer: "$name", title: "$portfolio.title", region: "$portfolio.region", image: { $arrayElemAt: ["$portfolio.galleryUrls", 0] } } }
  ]));
}));

router.get("/admin/designers", protect, isAdmin, wrap(async (req, res) => {
  res.json(await User.find({ role: "designer" }).sort({ createdAt: -1 }).select("name email city isVerified isApproved"));
}));
router.patch("/admin/designers/:id/verify", protect, isAdmin, wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid ID" });
  const verified = req.body.verified === true;
  const d = await User.findOneAndUpdate({ _id: req.params.id, role: "designer" }, { isVerified: verified, verifiedAt: verified ? new Date() : null, ...(verified && { isApproved: true }) }, { new: true }).select("isVerified");
  if (!d) return res.status(404).json({ message: "Designer not found" });
  res.json(d);
}));
router.get("/admin/reviews", protect, isAdmin, wrap(async (req, res) => {
  res.json(await Review.find({ status: "pending" }).sort({ createdAt: -1 }).limit(100).populate("designer customer", "name"));
}));
router.patch("/admin/reviews/:id", protect, isAdmin, wrap(async (req, res) => {
  const { status } = req.body;
  if (!mongoose.isValidObjectId(req.params.id) || !["approved", "rejected"].includes(status)) return res.status(400).json({ message: "Invalid request" });
  await Review.findByIdAndUpdate(req.params.id, { status });
  res.json({ success: true });
}));

module.exports = router;
