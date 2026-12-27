const mongoose = require("mongoose");
const appointmentSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  designer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  date: {
    type: Date,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  note: {
    type: String,
    default: ""
  },
  status: {
    type: String,
    enum: ["pending", "assigned", "rescheduled", "confirmed", "cancelled", "completed", "rejected_by_designer"],
    default: "pending"
  }
}, {
  timestamps: true
});
appointmentSchema.index({ customer: 1, createdAt: -1 });
appointmentSchema.index({ designer: 1, createdAt: -1 });
module.exports = mongoose.model("Appointment", appointmentSchema);
