const express = require("express");
const router = express.Router();
const Appointment = require("../../models/shared/appointmentModel");
const User = require("../../models/shared/userModel");
const {
  protect,
  isAdmin
} = require("../../middleware/authMiddleware");
router.get("/", protect, isAdmin, async (req, res) => {
  try {
    const appointments = await Appointment.find().populate("customer", "name email").populate("designer", "name email").sort({
      createdAt: -1
    });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});
router.put("/:id/assign", protect, isAdmin, async (req, res) => {
  try {
    const {
      designerId
    } = req.body;
    if (!designerId) return res.status(400).json({
      message: "Designer ID zaroori hai"
    });
    const appointment = await Appointment.findByIdAndUpdate(req.params.id, {
      designer: designerId,
      status: "assigned"
    }, {
      new: true
    }).populate("customer", "name email").populate("designer", "name email");
    if (!appointment) return res.status(404).json({
      message: "Appointment nahi mili"
    });
    res.json(appointment);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});
router.put("/:id/status", protect, isAdmin, async (req, res) => {
  try {
    const {
      status
    } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(req.params.id, {
      status
    }, {
      new: true
    }).populate("customer", "name email").populate("designer", "name email");
    if (!appointment) return res.status(404).json({
      message: "Appointment nahi mili"
    });
    res.json(appointment);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});
router.get("/designers", protect, isAdmin, async (req, res) => {
  try {
    const designers = await User.find({
      role: "designer"
    }, "name email avatar");
    res.json(designers);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});
module.exports = router;
