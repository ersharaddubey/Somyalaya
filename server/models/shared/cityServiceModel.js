const mongoose = require('mongoose');
const keywordSchema = new mongoose.Schema({
  slug: {
    type: String,
    required: true
  },
  label: {
    type: String,
    required: true
  },
  question: {
    type: String,
    required: true
  },
  searchVolume: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
});
const cityServiceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  slug: {
    type: String,
    required: true,
    unique: true
  },
  state: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  displayOrder: {
    type: Number,
    default: 0
  },
  keywords: [keywordSchema]
}, {
  timestamps: true
});
cityServiceSchema.index({
  isActive: 1,
  displayOrder: 1
});
module.exports = mongoose.model('CityService', cityServiceSchema);
