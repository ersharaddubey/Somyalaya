const User        = require("../../models/shared/User");
const Project     = require("../../models/shared/Project");
const Appointment = require("../../models/shared/Appointment");
const Invoice     = require("../../models/customer/Invoice");
const Payment     = require("../../models/shared/Payment");
const Message     = require("../../models/shared/Message");
const Quotation   = require("../../models/designer/Quotation");
const QuoteRequest = require("../../models/customer/QuoteRequest");
const LeadGeneration = require("../../models/shared/LeadGeneration");
const ArchivedFaq = require("../../models/shared/ArchivedFaq");

const archiveApprovedFaqs = async (designer) => {
  if (!designer || !designer.portfolio) return;
  const allFaqs = [];
  for (const portfolioItem of designer.portfolio) {
    for (const faq of (portfolioItem.faqs || [])) {
      if (faq.question && faq.answer) {
        allFaqs.push({
          question: faq.question,
          answer: faq.answer,
          designerId: ArchivedFaq.DEFAULT_DESIGNER_ID,
          designerEmail: ArchivedFaq.DEFAULT_DESIGNER_EMAIL,
          designerName: ArchivedFaq.DEFAULT_DESIGNER_NAME,
        });
      }
    }
  }
  if (allFaqs.length > 0) {
    await ArchivedFaq.insertMany(allFaqs);
  }
};

const deleteProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User nahi mila" });

    await archiveApprovedFaqs(user);
    await User.findByIdAndDelete(req.user._id);

    res.json({ message: "Profile delete ho gayi aur approved FAQs archived ho gaye." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getDashboard = async (req, res) => {
  try {
    const designerId = req.user._id;
    const [projects, quotations, leads, payments] = await Promise.all([
      Project.countDocuments({ designer: designerId }),
      Quotation.countDocuments({ designer: designerId }),
      Quotation.countDocuments({ designer: designerId, status: "pending" }),
      Quotation.find({ designer: designerId, status: "accepted" }),
    ]);
    const revenue = payments.reduce((sum, q) => sum + (q.amount || 0), 0);
    res.json({ projects, quotations, leads, revenue });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({ designer: req.user._id })
      .populate("customer", "name email")
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getLeads = async (req, res) => {
  try {
    const leads = await LeadGeneration.find({
      assignedDesigner: req.user._id,
    }).sort({ createdAt: -1 });
    res.json(leads);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const acceptLead = async (req, res) => {
  try {
    const lead = await LeadGeneration.findOne({
      _id: req.params.id,
      assignedDesigner: req.user._id,
    });
    if (!lead) return res.status(404).json({ message: "Lead nahi mili" });

    const project = await Project.create({
      name: lead.name,
      description: lead.scope || "",
      category: lead.propertyType || "",
      budget: lead.budget || "",
      timeline: lead.timeline || "",
      phone: lead.phone || "",
      email: lead.email || "",
      city: lead.city || "",
      propertyType: lead.propertyType || "",
      source: lead.source || "",
      whatsapp: lead.whatsapp || false,
      designer: req.user._id,
      status: "pending",
    });

    console.log('Project created:', project._id);

    lead.status = "converted";
    lead.assignedDesigner = null;
    lead.assignedAt = null;
    await lead.save();

    res.json({ message: "Lead accept ho gayi, project ban gaya" });
  } catch (err) { 
    console.error('Accept error:', err);
    res.status(500).json({ message: err.message }); 
  }
};

const rejectLead = async (req, res) => {
  try {
    const lead = await LeadGeneration.findOne({
      _id: req.params.id,
      assignedDesigner: req.user._id,
    });
    if (!lead) return res.status(404).json({ message: "Lead nahi mili" });

    lead.assignedDesigner = null;
    lead.assignedAt = null;
    lead.status = "new";
    await lead.save();

    res.json({ message: "Lead reject ho gayi, admin ko wapas gayi" });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getMyQuotations = async (req, res) => {
  try {
    const quotations = await Quotation.find({ designer: req.user._id })
      .populate("customer", "name email")
      .populate("project", "name")
      .sort({ createdAt: -1 });
    res.json(quotations);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createQuotation = async (req, res) => {
  try {
    const { quoteRequestId, projectId, customerId, projectName, amount, timeline, includes, note } = req.body;
    if (!amount) return res.status(400).json({ message: "Amount required hai" });
    let customer = customerId;
    let pName = projectName;
    let linkFields = {};
    if (quoteRequestId) {
      const qr = await QuoteRequest.findOne({ _id: quoteRequestId, assignedDesigner: req.user._id });
      if (!qr) return res.status(404).json({ message: "Quote request not found" });
      customer = qr.customer; pName = qr.projectName; linkFields.quoteRequest = quoteRequestId;
      qr.status = "quoted"; await qr.save();
    } else if (projectId) {
      const proj = await Project.findOne({ _id: projectId, designer: req.user._id });
      if (!proj) return res.status(404).json({ message: "Project not found" });
      customer = proj.customer; pName = proj.name; linkFields.project = projectId;
    }
    if (!customer) return res.status(400).json({ message: "Customer ID required hai" });
    const quotation = await Quotation.create({
      ...linkFields,
      designer: req.user._id,
      customer,
      projectName: pName || "Project",
      amount, timeline, includes, note,
      status: "pending_approval",
    });
    if (quoteRequestId) await QuoteRequest.findByIdAndUpdate(quoteRequestId, { quotation: quotation._id });
    const populated = await quotation.populate("customer", "name email");
    res.status(201).json({ message: "Quotation sent for approval!", quotation: populated });
  } catch (err) { res.status(500).json({ message: "Server error" }); }
};

const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ designer: req.user._id })
      .populate("customer", "name email")
      .sort({ date: -1 });
    res.json(appointments);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const updateAppointment = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["confirmed", "rejected_by_designer", "completed", "cancelled"];
    if (!allowed.includes(status)) return res.status(400).json({ message: `Invalid status: ${status}` });
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, designer: req.user._id },
      { status },
      { new: true }
    ).populate("customer", "name email");
    if (!appointment) return res.status(404).json({ message: "Appointment nahi mila" });
    res.json(appointment);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ designer: req.user._id }).sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ designer: req.user._id })
      .populate("customer", "name email")
      .populate("project", "name")
      .sort({ createdAt: -1 });
    res.json(invoices);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const createInvoice = async (req, res) => {
  try {
    const { customerId, projectId, projectName, items, amount, dueDate, note } = req.body;
    if (!customerId || !amount) return res.status(400).json({ message: "Customer aur amount required hai" });
    if (!projectName) return res.status(400).json({ message: "Project name required hai" });
    const invoiceNumber = `INV-${Date.now()}`;
    const invoice = await Invoice.create({
      designer: req.user._id,
      customer: customerId,
      project: projectId || null,
      projectName,
      invoiceNumber,
      items: items || [],
      amount,
      dueDate: dueDate || null,
      note,
      status: "unpaid",
    });
    res.status(201).json(invoice);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const approveInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, designer: req.user._id });
    if (!invoice) return res.status(404).json({ message: "Invoice nahi mila" });
    invoice.status = "unpaid"; await invoice.save();
    res.json({ success: true, invoice });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const rejectInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, designer: req.user._id });
    if (!invoice) return res.status(404).json({ message: "Invoice nahi mila" });
    invoice.status = "rejected"; await invoice.save();
    res.json({ success: true, invoice });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getRevenue = async (req, res) => {
  try {
    const quotations = await Quotation.find({ designer: req.user._id, status: "accepted" });
    const total = quotations.reduce((sum, q) => sum + (q.amount || 0), 0);
    const thisMonth = quotations
      .filter((q) => {
        const d = new Date(q.updatedAt);
        const now = new Date();
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((sum, q) => sum + (q.amount || 0), 0);
    const pending = await Quotation.find({ designer: req.user._id, status: "pending" });
    const pendingAmount = pending.reduce((sum, q) => sum + (q.amount || 0), 0);
    res.json({ total, thisMonth, pending: pendingAmount, quotations });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) return res.status(404).json({ message: "User nahi mila" });
    const userData = user.toObject();
    userData.socials = Object.fromEntries(user.socials || new Map());
    res.json(userData);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, address, city, profileImage, profileImageId } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, address, city, profileImage, profileImageId },
      { new: true, runValidators: true }
    ).select("-password");
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getPortfolio = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("portfolio bio experience skills");
    res.json({ portfolio: user.portfolio || [], bio: user.bio, experience: user.experience, skills: user.skills });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const parseGalleryUrls = (galleryUrlsField) => {
  if (!galleryUrlsField) return [];
  if (Array.isArray(galleryUrlsField)) return galleryUrlsField.filter(Boolean);
  if (typeof galleryUrlsField === 'string') {
    try {
      const parsed = JSON.parse(galleryUrlsField);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
      return [parsed].filter(Boolean);
    } catch {
      return [galleryUrlsField].filter(Boolean);
    }
  }
  return [];
};

const addPortfolioItem = async (req, res) => {
  try {
    const { title, description, category, subCategory, services, isFeatured, faqs, galleryUrls } = req.body;
    let finalGalleryUrls = parseGalleryUrls(galleryUrls);
    if (finalGalleryUrls.length === 0 && req.files?.['galleryUrls']) {
      finalGalleryUrls = req.files['galleryUrls'].map(file => file.path || `/uploads/${file.filename}`);
    }
    let parsedFaqs = [];
if (Array.isArray(faqs)) {
  parsedFaqs = faqs;
} else if (faqs) {
  try { parsedFaqs = JSON.parse(faqs); } catch { parsedFaqs = []; }
}
    const item = {
      title: title || subCategory || category,
      description: description || '',
      category,
      subCategory: subCategory || '',
      services: services || '',
      galleryUrls: finalGalleryUrls,
      isFeatured: isFeatured === 'true' || isFeatured === true,
      faqs: parsedFaqs,
    };
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $push: { portfolio: item } },
      { new: true }
    ).select("portfolio");
    res.json(user.portfolio);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const updatePortfolioItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { category, subCategory, services, description, isFeatured, faqs, galleryUrls, existingGalleryUrls } = req.body;
    let finalGalleryUrls = parseGalleryUrls(existingGalleryUrls);
    const newUrls = parseGalleryUrls(galleryUrls);
    finalGalleryUrls = [...finalGalleryUrls, ...newUrls];
    if (req.files?.['galleryUrls']) {
      const uploadedPaths = req.files['galleryUrls'].map(file => file.path || `/uploads/${file.filename}`);
      finalGalleryUrls = [...finalGalleryUrls, ...uploadedPaths];
    }
    finalGalleryUrls = [...new Set(finalGalleryUrls)];
    let parsedFaqs = [];
if (Array.isArray(faqs)) {
  parsedFaqs = faqs;
} else if (faqs) {
  try { parsedFaqs = JSON.parse(faqs); } catch { parsedFaqs = []; }
}
    const user = await User.findOneAndUpdate(
      { _id: req.user._id, "portfolio._id": itemId },
      {
        $set: {
          "portfolio.$.category": category,
          "portfolio.$.subCategory": subCategory || '',
          "portfolio.$.title": subCategory || category,
          "portfolio.$.services": services || '',
          "portfolio.$.description": description || '',
          "portfolio.$.isFeatured": isFeatured === 'true' || isFeatured === true,
          "portfolio.$.galleryUrls": finalGalleryUrls,
          "portfolio.$.faqs": parsedFaqs,
        }
      },
      { new: true }
    ).select("portfolio");
    if (!user) return res.status(404).json({ message: "Portfolio item ya user nahi mila" });
    res.json(user.portfolio);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const deletePortfolioItem = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { portfolio: { _id: req.params.itemId } } },
      { new: true }
    ).select("portfolio");
    res.json(user.portfolio);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const updateDesignerInfo = async (req, res) => {
  try {
    const { bio, experience, skills } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { bio, experience, skills },
      { new: true }
    ).select("bio experience skills");
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getAssignedRequests = async (req, res) => {
  try {
    const requests = await QuoteRequest.find({
      assignedDesigner: req.user._id,
      status: { $in: ["assigned", "quoted"] },
    }).populate("customer", "name email").sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) { res.status(500).json({ message: "Server error" }); }
};

const getChatCustomers = async (req, res) => {
  try {
    const projects = await Project.find({ designer: req.user._id }).populate("customer", "name email avatar");
    const customerMap = {};
    projects.forEach((p) => { if (p.customer) customerMap[p.customer._id] = p.customer; });
    res.json(Object.values(customerMap));
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getChatMessages = async (req, res) => {
  try {
    const { customerId } = req.params;
    const roomId = [req.user._id.toString(), customerId].sort().join("_");
    const messages = await Message.find({ roomId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = {
  getDashboard, getMyProjects, getLeads, acceptLead, rejectLead,
  getMyQuotations, createQuotation, getAppointments, updateAppointment,
  getPayments, getInvoices, createInvoice, approveInvoice, rejectInvoice,
  getRevenue, getProfile, updateProfile, deleteProfile, getPortfolio, addPortfolioItem,
  updatePortfolioItem, deletePortfolioItem, updateDesignerInfo,
  getChatCustomers, getChatMessages, getAssignedRequests,
};
