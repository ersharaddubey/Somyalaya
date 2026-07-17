const mongoose = require('mongoose');
const CategoryContentSchema = new mongoose.Schema({
  categoryKey: {
    type: String,
    required: true,
    unique: true
  },
  atelier: {
    type: String,
    required: true,
    default: "STUDIO ATELIER"
  },
  title1: {
    type: String,
    required: true,
    default: "BESPOKE"
  },
  title2: {
    type: String,
    required: true,
    default: "OBJECTS."
  },
  desc: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});
module.exports = mongoose.model('CategoryContent', CategoryContentSchema);
