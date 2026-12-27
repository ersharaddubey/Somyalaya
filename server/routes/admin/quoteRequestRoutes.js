const express = require("express");
const router = express.Router();
const QuoteRequest = require("../../models/customer/quoteRequestModel");
const Quotation = require("../../models/designer/quotationModel");
const User = require("../../models/shared/userModel");
const {
  protect,
  isAdmin
} = require("../../middleware/authMiddleware");
const {
  notify
} = require("../../utils/notify");
router.get("/", protect, isAdmin, async (req, res) => {
  try {
    const requests = await QuoteRequest.find().populate("customer", "name email phone city").populate("assignedDesigner", "name email phone city").populate("quotation").sort({
      createdAt: -1
    });
    res.json(requests);
  } catch (err) {
    res.status(500).json({
      message: "Server error"
    });
  }
});
router.get("/designers", protect, isAdmin, async (req, res) => {
  try {
    const designers = await User.find({
      role: "designer"
    }).select("name email");
    res.json(designers);
  } catch (err) {
    res.status(500).json({
      message: "Server error"
    });
  }
});
router.get("/quotations", protect, isAdmin, async (req, res) => {
  try {
    const quotations = await Quotation.find().populate("designer", "name email").populate("customer", "name email").populate("quoteRequest", "projectName").populate("project", "name").sort({
      createdAt: -1
    });
    res.json(quotations);
  } catch (err) {
    res.status(500).json({
      message: "Server error"
    });
  }
});
router.put("/quotations/:id/approve", protect, isAdmin, async (req, res) => {
  try {
    const q = await Quotation.findOneAndUpdate({ _id: req.params.id, status: "pending_approval" }, {
      status: "approved"
    }, {
      new: true
    }).populate("designer", "name").populate("customer", "name");
    if (!q) return res.status(409).json({
      message: "Quotation not found or already reviewed"
    });
    notify(req, q.designer._id, "quotation:approved", {
      message: `Tumhari quotation "${q.projectName}" approve ho gayi!`,
      quotationId: q._id
    });
    notify(req, q.customer._id, "quotation:new", {
      message: `Aapke liye naya quotation available hai: "${q.projectName}"`,
      quotationId: q._id
    });
    res.json({
      message: "Quotation approved",
      quotation: q
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error"
    });
  }
});
router.put("/quotations/:id/reject", protect, isAdmin, async (req, res) => {
  try {
    const {
      adminNote
    } = req.body;
    const q = await Quotation.findOneAndUpdate({ _id: req.params.id, status: "pending_approval" }, {
      status: "rejected",
      adminNote
    }, {
      new: true
    }).populate("designer", "name");
    if (!q) return res.status(409).json({
      message: "Quotation not found or already reviewed"
    });
    notify(req, q.designer._id, "quotation:rejected", {
      message: `Teri quotation "${q.projectName}" reject ho gayi.${adminNote ? ` Reason: ${adminNote}` : ""}`,
      quotationId: q._id
    });
    res.json({
      message: "Quotation rejected",
      quotation: q
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error"
    });
  }
});
router.put("/:id/assign", protect, isAdmin, async (req, res) => {
  try {
    const {
      designerId
    } = req.body;
    if (!designerId) return res.status(400).json({
      message: "Designer ID required"
    });
    const designer = await User.findOne({
      _id: designerId,
      role: "designer"
    });
    if (!designer) return res.status(404).json({
      message: "Designer not found"
    });
    const request = await QuoteRequest.findByIdAndUpdate(req.params.id, {
      assignedDesigner: designerId,
      status: "assigned"
    }, {
      new: true
    }).populate("customer", "name email phone city").populate("assignedDesigner", "name email phone city");
    if (!request) return res.status(404).json({
      message: "Request not found"
    });
    notify(req, designerId, "request:assigned", {
      message: `Tumhe naya quote request assign hua: "${request.projectName}"`,
      requestId: request._id
    });
    res.json({
      message: "Designer assigned",
      request
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error"
    });
  }
});
router.put("/:id/status", protect, isAdmin, async (req, res) => {
  try {
    const {
      status
    } = req.body;
    const allowed = ["pending", "assigned", "quoted", "accepted", "rejected"];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${allowed.join(", ")}`
      });
    }
    const request = await QuoteRequest.findByIdAndUpdate(req.params.id, {
      status
    }, {
      new: true
    }).populate("customer", "name email phone city").populate("assignedDesigner", "name email phone city");
    if (!request) return res.status(404).json({
      message: "Request not found"
    });
    res.json({
      message: "Status updated",
      request
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error"
    });
  }
});
router.put("/:id/unassign", protect, isAdmin, async (req, res) => {
  try {
    const request = await QuoteRequest.findByIdAndUpdate(req.params.id, {
      assignedDesigner: null,
      status: "pending"
    }, {
      new: true
    }).populate("customer", "name email phone city").populate("assignedDesigner", "name email phone city");
    if (!request) return res.status(404).json({
      message: "Request not found"
    });
    res.json({
      message: "Designer removed",
      request
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error"
    });
  }
});
module.exports = router;
