const mongoose = require("mongoose");
const requestNonceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  nonce: { type: String, required: true, maxlength: 128 },
  expiresAt: { type: Date, required: true }
}, { versionKey: false });
requestNonceSchema.index({ userId: 1, nonce: 1 }, { unique: true });
requestNonceSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
module.exports = mongoose.model("RequestNonce", requestNonceSchema);
