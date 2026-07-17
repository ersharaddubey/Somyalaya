const mongoose = require('mongoose');
const referralSchema = new mongoose.Schema({
  referrer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  referee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  refereeRole: {
    type: String,
    enum: ['CUSTOMER', 'DESIGNER'],
    required: true
  },
  status: {
    type: String,
    enum: ['PENDING', 'COMPLETED'],
    default: 'PENDING'
  },
  rewardDisbursed: {
    type: Boolean,
    default: false
  },
  extraDiscountApplicable: {
    type: Boolean,
    default: false
  },
  extraDiscountUsed: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});
module.exports = mongoose.model('Referral', referralSchema);
