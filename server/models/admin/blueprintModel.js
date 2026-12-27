const mongoose = require('mongoose');
const BlueprintSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  description: String,
  price: Number,
  style: String,
  image: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});
BlueprintSchema.index({ createdAt: -1 });
module.exports = mongoose.model('Blueprint', BlueprintSchema);
