const mongoose = require('mongoose');

// Permanent image catalog. Unsplash rows store metadata + the hotlink URL only
// (Unsplash API rules require hotlinking; do not re-host those files).
const catalogImageSchema = new mongoose.Schema({
  source: { type: String, enum: ['project', 'licensed', 'unsplash'], required: true },
  sourceId: { type: String, required: true },
  url: { type: String, required: true, match: /^https:\/\// },
  thumbUrl: String,
  alt: { type: String, default: '' },
  creditName: { type: String, default: '' },
  creditUrl: { type: String, default: '' },
  license: { type: String, default: '' },
  isIndian: { type: Boolean, default: false },
  queries: { type: [String], index: true },
  priority: { type: Number, default: 1 }, // project 3, licensed 2, unsplash 1
  status: { type: String, enum: ['approved', 'hidden'], default: 'approved' }
}, { timestamps: true });
catalogImageSchema.index({ source: 1, sourceId: 1 }, { unique: true });

catalogImageSchema.index({ status: 1, isIndian: 1, priority: -1, createdAt: -1 });

module.exports = mongoose.model('CatalogImage', catalogImageSchema);
