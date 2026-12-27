const mongoose = require("mongoose");
// One row per daily harvest, so admins can confirm the schedule is really running.
const schema = new mongoose.Schema({ city: String, stored: Number }, { timestamps: true });
schema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });
module.exports = mongoose.model("ImageRun", schema);
