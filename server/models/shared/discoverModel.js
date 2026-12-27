const mongoose = require('mongoose');
const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    default: 'PENDING'
  },
  explanation: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    default: 'general'
  }
}, {
  timestamps: true
});
questionSchema.index({ answer: 1, createdAt: -1 });
module.exports = mongoose.model('Question', questionSchema);
