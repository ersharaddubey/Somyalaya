const mongoose = require('mongoose');

const contactInquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 150
    },
    projectScope: {
      type: String,
      enum: ['Residential', 'Commercial', 'Modular Kitchen', 'Turnkey Studio'],
      default: 'Residential'
    },
    budgetRange: {
      type: String,
      enum: ['₹5L - ₹15L', '₹15L - ₹30L', '₹30L+'],
      default: '₹5L - ₹15L'
    },
    designTheme: {
      type: String,
      enum: ['Minimalist', 'Luxury Modern', 'Japandi', 'Industrial'],
      default: 'Minimalist'
    },
    timeline: {
      type: String,
      enum: ['Immediate', '1-3 Months', '3+ Months'],
      default: '1-3 Months'
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Closed'],
      default: 'New'
    }
  },
  { timestamps: true }
);

contactInquirySchema.index({ createdAt: -1 });
module.exports = mongoose.model('ContactInquiry', contactInquirySchema);