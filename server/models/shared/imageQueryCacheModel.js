const mongoose = require('mongoose');

const imageQueryCacheSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  sourceIds: [String],
  fetchedAt: { type: Date, required: true }
});

module.exports = mongoose.model('ImageQueryCache', imageQueryCacheSchema);
