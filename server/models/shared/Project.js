const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: { type: String, default: "" },
    budget: { type: String, default: "" },
    deadline: { type: Date },
    requirements: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed", "cancelled"],
      default: "pending",
    },

    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    city: { type: String, default: "" },
    propertyType: { type: String, default: "" },
    timeline: { type: String, default: "" },
    services: { type: String, default: "" },
    message: { type: String, default: "" },
    source: { type: String, default: "" },
    whatsapp: { type: Boolean, default: false },

    images: [{ type: String, default: "" }],

    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    designer: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    quoteRequest: { type: mongoose.Schema.Types.ObjectId, ref: "Quote", default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);
