const User = require("../../models/shared/User");
const Project = require("../../models/shared/Project");
const Appointment = require("../../models/shared/Appointment");
const Invoice = require("../../models/customer/Invoice");
const Payment = require("../../models/shared/Payment");
const Message = require("../../models/shared/Message");
const Quotation = require("../../models/designer/Quotation");

const getDashboard = async (req, res) => {
  try {
    const customerId = req.user._id;
    const [activeProjects, pendingQuotations, upcomingAppointments, payments, recentProjects] = await Promise.all([
      Project.countDocuments({ customer: customerId, status: { $in: ["pending", "in-progress"] } }),
      Quotation.countDocuments({ customer: customerId, status: "pending" }),
      Appointment.countDocuments({ customer: customerId, status: { $in: ["pending", "confirmed"] } }),
      Payment.find({ customer: customerId, status: "paid" }),
      Project.find({ customer: customerId }).sort({ createdAt: -1 }).limit(5).populate("designer", "name"),
    ]);
    const totalPayments = payments.reduce((sum, p) => sum + p.amount, 0);
    res.json({ stats: { activeProjects, pendingQuotations, upcomingAppointments, totalPayments }, recentProjects });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) return res.status(404).json({ message: "User nahi mila" });
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const updateProfile = async (req, res) => {
  try {
    // FIX: sirf safe fields — role, email, password kabhi update nahi hoga
    const { name, phone, address, city, profileImage, profileImageId, coverImage, coverImageId } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, address, city, profileImage, profileImageId, coverImage, coverImageId },
      { new: true, runValidators: true }
    ).select("-password");

    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ customer: req.user._id })
      .sort({ createdAt: -1 })
      .populate("designer", "name email");
    res.json(projects);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createProject = async (req, res) => {
  try {
    const { name, description, category, budget, deadline, requirements } = req.body;
    if (!name || !description) return res.status(400).json({ message: "Name aur description zaroori hai" });
    const project = await Project.create({
      name, description, category, budget, deadline, requirements,
      customer: req.user._id
    });
    res.status(201).json(project);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ customer: req.user._id })
      .sort({ date: -1 })
      .populate("designer", "name email");
    res.json(appointments);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createAppointment = async (req, res) => {
  try {
    const { designerId, date, time, note } = req.body;
    if (!designerId || !date || !time)
      return res.status(400).json({ message: "Designer, date aur time zaroori hai" });
    const appointment = await Appointment.create({
      customer: req.user._id, designer: designerId, date, time, note
    });
    const populated = await appointment.populate("designer", "name email");
    res.status(201).json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const deleteAppointment = async (req, res) => {
  try {
    // FIX: customer sirf apni appointment delete kar sakta hai
    const appointment = await Appointment.findOneAndDelete({
      _id: req.params.id,
      customer: req.user._id
    });
    if (!appointment) return res.status(404).json({ message: "Appointment nahi mili" });
    res.json({ message: "Appointment delete ho gayi" });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getQuotations = async (req, res) => {
  try {
    const quotations = await Quotation.find({ customer: req.user._id })
      .sort({ createdAt: -1 })
      .populate("designer", "name email");
    res.json(quotations);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const respondToQuotation = async (req, res) => {
  try {
    const { id, action } = req.params;
    if (!["accept", "reject"].includes(action))
      return res.status(400).json({ message: "Action sirf accept ya reject ho sakta hai" });
    const status = action === "accept" ? "accepted" : "rejected";
    // FIX: customer sirf apni quotation update kar sakta hai
    const quotation = await Quotation.findOneAndUpdate(
      { _id: id, customer: req.user._id },
      { status },
      { new: true }
    ).populate("designer", "name email");
    if (!quotation) return res.status(404).json({ message: "Quotation nahi mili" });
    res.json(quotation);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ customer: req.user._id, status: "paid" }).sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getPendingPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ customer: req.user._id, status: "pending" }).sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createRazorpayOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ message: "Valid amount dalo" });
    const Razorpay = require("razorpay");
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`
    });
    res.json(order);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const verifyPayment = async (req, res) => {
  try {
    const crypto = require("crypto");
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentId } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !paymentId)
      return res.status(400).json({ message: "Saari payment details do" });
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");
    if (expectedSign !== razorpay_signature)
      return res.status(400).json({ message: "Invalid signature" });
    // FIX: sirf paymentId se update — customer ownership verify
    await Payment.findOneAndUpdate(
      { _id: paymentId, customer: req.user._id },
      { status: "paid", razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id, paidAt: new Date() }
    );
    res.json({ message: "Payment successfully verified!" });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ customer: req.user._id })
      .sort({ createdAt: -1 })
      .populate("designer", "name email");
    res.json(invoices);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const downloadInvoice = async (req, res) => {
  try {
    // FIX: customer sirf apna invoice download kar sakta hai
    const invoice = await Invoice.findOne({ _id: req.params.id, customer: req.user._id })
      .populate("designer", "name email")
      .populate("project", "name");
    if (!invoice) return res.status(404).json({ message: "Invoice nahi mila" });
    const lines = [
      `INVOICE`,
      `Invoice No: ${invoice.invoiceNumber}`,
      `Date: ${new Date(invoice.createdAt).toLocaleDateString("en-IN")}`,
      `Status: ${invoice.status}`,
      ``,
      `Customer: ${req.user.name}`,
      `Designer: ${invoice.designer?.name || "N/A"}`,
      `Project: ${invoice.project?.name || "N/A"}`,
      ``,
      `Items:`,
      ...(invoice.items || []).map((i) => `  - ${i.name}: ₹${i.price}`),
      ``,
      `Total: ₹${invoice.amount}`
    ].join("\n");
    res.setHeader("Content-Type", "text/plain");
    res.setHeader("Content-Disposition", `attachment; filename=invoice-${invoice.invoiceNumber}.txt`);
    res.send(lines);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getChatDesigners = async (req, res) => {
  try {
    const projects = await Project.find({ customer: req.user._id, designer: { $ne: null } })
      .populate("designer", "name email avatar");
    const designerMap = {};
    projects.forEach((p) => { if (p.designer) designerMap[p.designer._id] = p.designer; });
    res.json(Object.values(designerMap));
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getChatMessages = async (req, res) => {
  try {
    const { designerId } = req.params;
    const roomId = [req.user._id.toString(), designerId].sort().join("_");
    const messages = await Message.find({ roomId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getDesignersList = async (req, res) => {
  try {
    const designers = await User.find({ role: "designer", isActive: true })
      .select("name email avatar");
    res.json(designers);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = {
  getDashboard, getProfile, updateProfile, getProjects, createProject,
  getAppointments, createAppointment, deleteAppointment,
  getQuotations, respondToQuotation,
  getPayments, getPendingPayments, createRazorpayOrder, verifyPayment,
  getInvoices, downloadInvoice,
  getChatDesigners, getChatMessages, getDesignersList
};