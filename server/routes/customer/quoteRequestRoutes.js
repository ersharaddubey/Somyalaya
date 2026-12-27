const { leadSubmissionLimiter } = require("../../middleware/rateLimiterMiddleware");
const express = require("express");
const router = express.Router();
const QuoteRequest = require("../../models/customer/quoteRequestModel");
const Quotation = require("../../models/designer/quotationModel");
const {
  protect
} = require("../../middleware/authMiddleware");
  router.post("/", protect, leadSubmissionLimiter, async (req, res) => {
  try {
    const {
      projectName,
      description,
      budget,
      roomType
    } = req.body;
    if (!projectName) return res.status(400).json({
      message: "Project name required"
    });
    const request = await QuoteRequest.create({
      customer: req.user._id,
      projectName,
      description,
      budget,
      roomType
    });
    res.status(201).json(request);
  } catch (err) {
    res.status(500).json({
      message: "Server error"
    });
  }
});
router.get("/", protect, async (req, res) => {
  try {
    const requests = await QuoteRequest.find({
      customer: req.user._id
    }).populate("assignedDesigner", "name email").populate("quotation").sort({
      createdAt: -1
    });
    res.json(requests);
  } catch (err) {
    res.status(500).json({
      message: "Server error"
    });
  }
});
router.get("/quotations", protect, async (req, res) => {
  try {
    const quotations = await Quotation.find({
      customer: req.user._id,
      status: { $in: ["approved", "accepted", "declined"] }
    }).populate("designer", "name email").sort({
      createdAt: -1
    });
    res.json(quotations);
  } catch (err) {
    res.status(500).json({
      message: "Server error"
    });
  }
});
router.put("/quotations/:id/accept", protect, async (req, res) => {
  try {
    const quotation = await Quotation.findOne({
      _id: req.params.id,
      customer: req.user._id
    });
    if (!quotation) return res.status(404).json({
      message: "Quotation not found"
    });
    if (quotation.status !== "approved") return res.status(400).json({
      message: "Sirf approved quotation accept ho sakti hai"
    });
    quotation.status = "accepted";
    await quotation.save();
    if (quotation.quoteRequest) await QuoteRequest.findByIdAndUpdate(quotation.quoteRequest, {
      status: "accepted"
    });
    res.json({
      message: "Quotation accepted",
      quotation
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error"
    });
  }
});
router.put("/quotations/:id/reject", protect, async (req, res) => {
  try {
    const quotation = await Quotation.findOne({
      _id: req.params.id,
      customer: req.user._id
    });
    if (!quotation) return res.status(404).json({
      message: "Quotation not found"
    });
    if (quotation.status !== "approved") return res.status(400).json({
      message: "Sirf approved quotation decline ho sakti hai"
    });
    quotation.status = "declined";
    await quotation.save();
    if (quotation.quoteRequest) await QuoteRequest.findByIdAndUpdate(quotation.quoteRequest, {
      status: "rejected"
    });
    res.json({
      message: "Quotation declined",
      quotation
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error"
    });
  }
});
module.exports = router;
