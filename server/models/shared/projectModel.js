const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ""
  },
  category: {
    type: String,
    default: ""
  },
  budget: {
    type: String,
    default: ""
  },
  deadline: {
    type: Date
  },
  requirements: {
    type: String,
    default: ""
  },
  status: {
    type: String,
    enum: ["pending", "in-progress", "completed", "cancelled"],
    default: "pending"
  },
  phone: {
    type: String,
    default: ""
  },
  email: {
    type: String,
    default: ""
  },
  city: {
    type: String,
    default: ""
  },
  propertyType: {
    type: String,
    default: ""
  },
  timeline: {
    type: String,
    default: ""
  },
  services: {
    type: String,
    default: ""
  },
  message: {
    type: String,
    default: ""
  },
  source: {
    type: String,
    default: ""
  },
  whatsapp: {
    type: Boolean,
    default: false
  },
  images: [{
    type: String,
    default: ""
  }],
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  designer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  quoteRequest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "QuoteRequest", // 🔥 FIX: "Quote" se badalkar "QuoteRequest" kar diya hai
    default: null
  },
  fromLead: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "LeadGeneration",
    default: null
  },
  designLinks: {
    type: [String],
    default: []
  },
  designLinkStatus: {
    type: String,
    enum: ["none", "pending_admin", "approved", "rejected"],
    default: "none"
  },
  designLinkSubmittedAt: {
    type: Date,
    default: null
  },
  designLinkReviewedAt: {
    type: Date,
    default: null
  },
  designLinkRejectReason: {
    type: String,
    default: ""
  },
  customerDesignDecision: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },
  customerDesignRespondedAt: {
    type: Date,
    default: null
  },
  customerDesignRejectReason: {
    type: String,
    default: ""
  }
}, {
  timestamps: true
});

projectSchema.index({ customer: 1, createdAt: -1 });
projectSchema.index({ designer: 1, createdAt: -1 });
projectSchema.index({ createdAt: -1 });
module.exports = mongoose.model("Project", projectSchema);