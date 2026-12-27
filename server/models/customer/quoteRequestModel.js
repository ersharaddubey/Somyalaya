const mongoose = require("mongoose");
const quoteRequestSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  projectName: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  budget: {
    type: String
  },
  roomType: {
    type: String
  },
  status: {
    type: String,
    enum: ["pending", "assigned", "quoted", "accepted", "rejected", "in-progress", "completed", "cancelled"],
    default: "pending"
  },
  assignedDesigner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  quotation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Quotation",
    default: null
  }
}, {
  timestamps: true
});
quoteRequestSchema.index({ customer: 1, createdAt: -1 });
quoteRequestSchema.index({ assignedDesigner: 1, createdAt: -1 });
module.exports = mongoose.model("QuoteRequest", quoteRequestSchema);
