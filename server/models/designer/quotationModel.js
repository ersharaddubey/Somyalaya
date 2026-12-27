const mongoose = require("mongoose");
const quotationSchema = new mongoose.Schema({
  quoteRequest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "QuoteRequest"
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project"
  },
  designer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  projectName: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  timeline: {
    type: String
  },
  includes: {
    type: String
  },
  note: {
    type: String
  },
  status: {
    type: String,
    enum: ["pending_approval", "approved", "rejected", "accepted", "declined"],
    default: "pending_approval"
  },
  adminNote: {
    type: String
  }
}, {
  timestamps: true
});
quotationSchema.index({ designer: 1, status: 1, createdAt: -1 });
quotationSchema.index({ customer: 1, createdAt: -1 });
module.exports = mongoose.model("Quotation", quotationSchema);
