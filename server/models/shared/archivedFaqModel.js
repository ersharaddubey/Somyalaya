const mongoose = require('mongoose');
const DEFAULT_DESIGNER_ID = '6a477b0beee458a9887be1c0';
const DEFAULT_DESIGNER_EMAIL = 'designer@somyalaya.com';
const DEFAULT_DESIGNER_NAME = 'Somyalaya';
const archivedFaqSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    required: true
  },
  designerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: DEFAULT_DESIGNER_ID
  },
  designerEmail: {
    type: String,
    default: DEFAULT_DESIGNER_EMAIL
  },
  designerName: {
    type: String,
    default: DEFAULT_DESIGNER_NAME
  },
  archivedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});
archivedFaqSchema.index({
  archivedAt: -1
});
module.exports = mongoose.model('ArchivedFaq', archivedFaqSchema);
module.exports.DEFAULT_DESIGNER_ID = DEFAULT_DESIGNER_ID;
module.exports.DEFAULT_DESIGNER_EMAIL = DEFAULT_DESIGNER_EMAIL;
module.exports.DEFAULT_DESIGNER_NAME = DEFAULT_DESIGNER_NAME;
