const router = require("express").Router();
const {
  protect,
  isAdmin
} = require("../../middleware/authMiddleware");
const {
  createLead,
  getAllLeads,
  getLeadById,
  updateLeadStatus,
  deleteLead,
  convertLeadToProject
} = require("../../controllers/shared/leadGenerationController");
const LeadGeneration = require("../../models/shared/leadGenerationModel");
const User = require("../../models/shared/userModel");
const { leadSubmissionLimiter } = require("../../middleware/rateLimiterMiddleware");
router.get("/meta/designers", protect, isAdmin, async (req, res) => {
  try {
    const designers = await User.find({
      role: "designer",
      isActive: true
    }, "name email _id city state").lean();
    res.json(designers);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Could not fetch designers"
    });
  }
});
router.post("/", protect, leadSubmissionLimiter, createLead);
router.get("/", protect, isAdmin, getAllLeads);
router.get("/:id", protect, isAdmin, getLeadById);
router.put("/:id/status", protect, isAdmin, updateLeadStatus);
router.put("/:id/convert", protect, isAdmin, convertLeadToProject);
router.delete("/:id", protect, isAdmin, deleteLead);
router.put("/:id/assign", protect, isAdmin, async (req, res) => {
  try {
    const {
      designerId
    } = req.body;
    if (!designerId) return res.status(400).json({
      message: "designerId required"
    });
    const lead = await LeadGeneration.findByIdAndUpdate(req.params.id, {
      assignedDesigner: designerId,
      assignedAt: new Date(),
      status: "assigned"
    }, {
      new: true
    }).populate("assignedDesigner", "name email _id");
    if (!lead) return res.status(404).json({
      message: "Lead not found"
    });
    res.json(lead);
  } catch (err) {
    console.error("Assign Error:", err);
    res.status(500).json({
      message: err.message
    });
  }
});
router.put("/:id/unassign", protect, isAdmin, async (req, res) => {
  try {
    const lead = await LeadGeneration.findByIdAndUpdate(req.params.id, {
      assignedDesigner: null,
      assignedAt: null,
      status: "contacted"
    }, {
      new: true
    }).populate("assignedDesigner", "name email _id");
    if (!lead) return res.status(404).json({
      message: "Lead not found"
    });
    res.json(lead);
  } catch (err) {
    console.error("Unassign Error:", err);
    res.status(500).json({
      message: err.message
    });
  }
});
module.exports = router;
