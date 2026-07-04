const mongoose = require('mongoose');

const keywordSchema = new mongoose.Schema({
  slug: { type: String, required: true },      // "modular-kitchen"
  label: { type: String, required: true },     // "Modular Kitchen"
  // Question format for SEO / LLM indexing
  question: { type: String, required: true },  // "Best Modular Kitchen Interior Designers in Hyderabad?"
  searchVolume: { type: Number, default: 0 },  // optional priority sort
  isActive: { type: Boolean, default: true },
});

const cityServiceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },   // "Hyderabad"
    slug: { type: String, required: true, unique: true },   // "hyderabad"
    state: { type: String, default: '' },                   // "Telangana"
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
    keywords: [keywordSchema],
  },
  { timestamps: true }
);

// Index for fast lookup
cityServiceSchema.index({ isActive: 1, displayOrder: 1 });

module.exports = mongoose.model('CityService', cityServiceSchema);