const express = require("express");
const router = express.Router();
const Appointment = require("../../models/shared/appointmentModel");
const {
  protect,
  isCustomer
} = require("../../middleware/authMiddleware");
router.get("/", protect, isCustomer, async (req, res) => {
  try {
    const appointments = await Appointment.find({
      customer: req.user.id
    }).populate("designer", "name email avatar").sort({
      createdAt: -1
    });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});
router.post("/", protect, isCustomer, async (req, res) => {
  try {
    const {
      date,
      time,
      note
    } = req.body;
    if (!date || !time) return res.status(400).json({
      message: "Date aur time zaroori hai"
    });
    const appointment = new Appointment({
      customer: req.user.id,
      date,
      time,
      note,
      status: "pending"
    });
    await appointment.save();
    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});
router.patch("/:id/reschedule", protect, isCustomer, async (req, res) => {
  try {
    const {
      date,
      time
    } = req.body;
    if (!date || !time) return res.status(400).json({
      message: "Date aur time zaroori hai"
    });
    const appointment = await Appointment.findOneAndUpdate({
      _id: req.params.id,
      customer: req.user.id
    }, {
      date,
      time,
      status: "rescheduled"
    }, {
      new: true
    });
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
router.delete("/:id", protect, isCustomer, async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndDelete({
      _id: req.params.id,
      customer: req.user.id
    });
    if (!appointment) return res.status(404).json({
      message: "Appointment nahi mili"
    });
    res.json({
      message: "Appointment delete ho gayi"
    });
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});
module.exports = router;
