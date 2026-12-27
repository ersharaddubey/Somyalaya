const mongoose = require("mongoose");
const InvoiceItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  warrantyDuration: {
    type: String,
    default: ""
  }
});
const InvoiceSchema = new mongoose.Schema({
  invoiceNumber: {
    type: String,
    required: true,
    unique: true,
    default: () => "INV-" + Math.floor(100000 + Math.random() * 900000)
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project",
    required: true
  },
  projectName: {
    type: String,
    required: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  designer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ["pending_approval", "approved", "paid", "unpaid", "partial", "rejected"],
    default: "pending_approval"
  },
  dueDate: {
    type: Date
  },
  items: [InvoiceItemSchema],
  razorpayOrderId: {
    type: String
  },
  razorpayPaymentId: {
    type: String
  },
  cashfreeOrderId: {
    type: String,
    default: null
  },
  cashfreePaymentId: {
    type: String,
    default: null
  },
  paidAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});
InvoiceSchema.index({ customer: 1, createdAt: -1 });
InvoiceSchema.index({ designer: 1, createdAt: -1 });
InvoiceSchema.index({ cashfreeOrderId: 1 });
const rewardOnPaid = async doc => {
  if (doc?.status === "paid") await require("../../utils/referralReward")(doc.customer?._id || doc.customer);
};
InvoiceSchema.post("save", rewardOnPaid);
InvoiceSchema.post("findOneAndUpdate", rewardOnPaid);

module.exports = mongoose.model("Invoice", InvoiceSchema);
