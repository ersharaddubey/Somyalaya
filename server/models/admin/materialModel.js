const mongoose = require('mongoose');
const materialSchema = new mongoose.Schema({
  category: {
    type: String,
    default: 'staging',
    lowercase: true,
    trim: true
  },
  subCategory: {
    type: String,
    trim: true,
    uppercase: true,
    default: ''
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  look: {
    type: String,
    trim: true,
    default: ''
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  image: {
    type: String,
    default: ''
  },
  order: {
    type: Number,
    default: 0
  },
  date: {
    type: String,
    default: () => new Date().toLocaleDateString('en-IN')
  }
}, {
  timestamps: true
});
materialSchema.index({ category: 1, subCategory: 1, order: 1, createdAt: -1 });
module.exports = mongoose.model('Material', materialSchema);
