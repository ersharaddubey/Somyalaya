const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  designer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  day: { type: String, required: true },
  views: { type: Number, default: 0 }
});
schema.index({ designer: 1, day: 1 }, { unique: true });
module.exports = mongoose.model("DesignerStat", schema);
