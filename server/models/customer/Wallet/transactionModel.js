const mongoose = require('mongoose');
const transactionSchema = new mongoose.Schema({
  wallet: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Wallet',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    enum: ['CREDIT', 'DEBIT'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  referenceType: {
    type: String,
    enum: ['REFERRAL_CUSTOMER', 'REFERRAL_DESIGNER', 'BOOKING_PAYMENT', 'ADMIN_ADJUSTMENT'],
    required: true
  },
  referredUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  expiresAt: {
    type: Date,
    required: true
  },
  isExpired: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});
transactionSchema.index({ wallet: 1, createdAt: -1 });
transactionSchema.index({ user: 1, referenceType: 1 });
module.exports = mongoose.model('Transaction', transactionSchema);
