const mongoose = require("mongoose");
const leadSchema = new mongoose.Schema({
  city: {
    type: String,
    default: ""
  },
  propertyType: {
    type: String,
    default: ""
  },
  budget: {
    type: String,
    default: ""
  },
  timeline: {
    type: String,
    default: ""
  },
  scope: {
    type: String,
    default: ""
  },
  rooms: {
    type: Map,
    of: Number,
    default: {}
  },
  package: {
    type: String,
    default: ""
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    // signed-in customers may not have a phone number on their account
    required: function () { return !this.customer; },
    trim: true
  },
  email: {
    type: String,
    default: "",
    trim: true
  },
  message: {
    type: String,
    default: "",
    maxlength: 1000
  },
  whatsapp: {
    type: Boolean,
    default: true
  },
  source: {
    type: String,
    default: "Website"
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  status: {
    type: String,
    enum: ["new", "contacted", "assigned", "quoted", "converted", "dropped"],
    default: "new"
  },
  type: {
    type: String,
    enum: ["consultation", "lead-gen"],
    default: "lead-gen"
  },
  assignedDesigner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  assignedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});
leadSchema.index({ assignedDesigner: 1, createdAt: -1 });
leadSchema.index({ customer: 1, createdAt: -1 });
leadSchema.index({ status: 1, createdAt: -1 });
module.exports = mongoose.model("LeadGeneration", leadSchema);
