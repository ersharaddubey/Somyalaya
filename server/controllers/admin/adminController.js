const User        = require("../../models/shared/User");
const Project     = require("../../models/shared/Project");
const Quotation   = require("../../models/designer/Quotation");
const Payment     = require("../../models/shared/Payment");
const Invoice     = require("../../models/customer/Invoice");
const Appointment = require("../../models/shared/Appointment");
const Wallet      = require("../../models/customer/Wallet/Wallet");
const Transaction = require("../../models/customer/Wallet/Transaction");
const ArchivedFaq = require("../../models/shared/ArchivedFaq");

const archiveDesignerFaqs = async (designer) => {
  if (!designer || !designer.portfolio || designer.portfolio.length === 0) return;

  const toArchive = [];
  for (const portfolioItem of designer.portfolio) {
    for (const faq of (portfolioItem.faqs || [])) {
      if (faq.isApproved) {
        toArchive.push({
          question: faq.question,
          answer:   faq.answer,
        });
      }
    }
  }

  if (toArchive.length > 0) {
    await ArchivedFaq.insertMany(toArchive);
  }
};

const getDashboard = async (req, res) => {
  try {
    const [totalUsers, totalDesigners, totalProjects, payments] = await Promise.all([
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "designer" }),
      Project.countDocuments(),
      Payment.find({ status: "paid" }),
    ]);
    const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    res.json({ totalUsers, totalDesigners, totalProjects, totalRevenue });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "customer" }).select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getAllDesigners = async (req, res) => {
  try {
    const designers = await User.find({ role: "designer" }).select("-password").sort({ createdAt: -1 });
    res.json(designers);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find().populate("customer", "name email").populate("designer", "name email").sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const assignDesigner = async (req, res) => {
  try {
    const { designerId } = req.body;
    const { projectId } = req.params;
    if (!designerId) return res.status(400).json({ message: "Designer ID required hai" });
    const designer = await User.findOne({ _id: designerId, role: "designer" });
    if (!designer) return res.status(404).json({ message: "Designer nahi mila" });
    const project = await Project.findByIdAndUpdate(projectId, { designer: designerId, status: "in-progress" }, { new: true }).populate("customer", "name email").populate("designer", "name email");
    if (!project) return res.status(404).json({ message: "Project nahi mila" });
    res.json({ message: "Designer assign ho gaya!", project });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const unassignDesigner = async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.projectId, { designer: null, status: "pending" }, { new: true }).populate("customer", "name email");
    if (!project) return res.status(404).json({ message: "Project nahi mila" });
    res.json({ message: "Designer remove ho gaya!", project });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// UPDATED — ab flat individual-FAQ level pe pagination karta hai (default 50 per page)
// Query params: ?page=1&limit=50  ya  ?skip=0&limit=50
// Optional filter: ?status=pending | approved | all  (default: all)
const getAllDesignerFaqs = async (req, res) => {
  try {
    const page   = Math.max(parseInt(req.query.page) || 1, 1);
    const limit  = Math.min(parseInt(req.query.limit) || 50, 200); // safety cap
    const skip   = req.query.skip !== undefined ? parseInt(req.query.skip) : (page - 1) * limit;
    const status = req.query.status || "all"; // 'pending' | 'approved' | 'all'

    const designers = await User.find(
      { role: "designer", "portfolio.0": { $exists: true } },
      { name: 1, portfolio: 1 }
    );

    // Flatten to individual FAQ level
    let flatFaqs = [];
    for (const designer of designers) {
      for (const portfolioItem of (designer.portfolio || [])) {
        if (!portfolioItem.faqs || portfolioItem.faqs.length === 0) continue;
        portfolioItem.faqs.forEach((faq, faqIdx) => {
          flatFaqs.push({
            faqId:        faq._id,
            faqIdx,                       // needed for approve/reject/delete routes
            portfolioId:  portfolioItem._id,
            designerId:   designer._id,
            designerName: designer.name,
            category:     portfolioItem.category,
            subCategory:  portfolioItem.subCategory,
            question:     faq.question,
            answer:       faq.answer,
            isApproved:   !!faq.isApproved,
            createdAt:    faq.createdAt || null,
          });
        });
      }
    }

    // Optional status filter
    if (status === "pending") {
      flatFaqs = flatFaqs.filter(f => !f.isApproved);
    } else if (status === "approved") {
      flatFaqs = flatFaqs.filter(f => f.isApproved);
    }

    // Sort newest first if createdAt available, else keep insertion order
    flatFaqs.sort((a, b) => {
      if (a.createdAt && b.createdAt) return new Date(b.createdAt) - new Date(a.createdAt);
      return 0;
    });

    const total = flatFaqs.length;
    const paginated = flatFaqs.slice(skip, skip + limit);

    res.json({
      faqs:     paginated,
      total,
      page,
      limit,
      hasMore:  skip + paginated.length < total,
      counts: {
        all:      flatFaqs.length === total && status === "all" ? total : undefined, // fallback below covers all cases
      }
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const approveFaq = async (req, res) => {
  try {
    const { portfolioId, faqIdx } = req.params;
    const idx = parseInt(faqIdx);
    const user = await User.findOne({ "portfolio._id": portfolioId });
    if (!user) return res.status(404).json({ message: "Portfolio nahi mila" });
    const portfolioItem = user.portfolio.id(portfolioId);
    if (!portfolioItem) return res.status(404).json({ message: "Portfolio item nahi mila" });
    if (!portfolioItem.faqs[idx]) return res.status(404).json({ message: "FAQ nahi mila" });
    portfolioItem.faqs[idx].isApproved = true;
    await user.save();
    res.json({ message: "FAQ approved!", faq: portfolioItem.faqs[idx] });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const rejectFaq = async (req, res) => {
  try {
    const { portfolioId, faqIdx } = req.params;
    const idx = parseInt(faqIdx);
    const user = await User.findOne({ "portfolio._id": portfolioId });
    if (!user) return res.status(404).json({ message: "Portfolio nahi mila" });
    const portfolioItem = user.portfolio.id(portfolioId);
    if (!portfolioItem) return res.status(404).json({ message: "Portfolio item nahi mila" });
    if (!portfolioItem.faqs[idx]) return res.status(404).json({ message: "FAQ nahi mila" });
    portfolioItem.faqs[idx].isApproved = false;
    await user.save();
    res.json({ message: "FAQ unpublished!", faq: portfolioItem.faqs[idx] });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const deleteFaq = async (req, res) => {
  try {
    const { portfolioId, faqIdx } = req.params;
    const idx = parseInt(faqIdx);
    const user = await User.findOne({ "portfolio._id": portfolioId });
    if (!user) return res.status(404).json({ message: "Portfolio nahi mila" });
    const portfolioItem = user.portfolio.id(portfolioId);
    if (!portfolioItem) return res.status(404).json({ message: "Portfolio item nahi mila" });
    if (!portfolioItem.faqs[idx]) return res.status(404).json({ message: "FAQ nahi mila" });
    portfolioItem.faqs.splice(idx, 1);
    await user.save();
    res.json({ message: "FAQ delete ho gaya!" });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

const getArchivedFaqs = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const skip = (page - 1) * limit;

    const total = await ArchivedFaq.countDocuments();
    const faqs = await ArchivedFaq.find()
      .sort({ archivedAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      faqs,
      total,
      page,
      limit,
      hasMore: skip + faqs.length < total,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getWalletOverview = async (req, res) => {
  try {
    const customers = await User.find({ role: "customer" }).select("name email myReferralCode");
    const designers = await User.find({ role: "designer" }).select("name email myReferralCode");

    const enrichUsers = async (users) => {
      return await Promise.all(users.map(async (u) => {
        const wallet = await Wallet.findOne({ user: u._id });
        const referrals = await Transaction.countDocuments({
          user: u._id, type: 'CREDIT',
          referenceType: { $in: ['REFERRAL_CUSTOMER', 'REFERRAL_DESIGNER'] }
        });
        const totalEarnedAgg = await Transaction.aggregate([
          { $match: { user: u._id, type: 'CREDIT' } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        return {
          _id: u._id,
          name: u.name,
          email: u.email,
          referralCode: u.myReferralCode,
          balance: wallet?.balance || 0,
          referrals,
          totalEarned: totalEarnedAgg[0]?.total || 0
        };
      }));
    };

    const [customerData, designerData] = await Promise.all([
      enrichUsers(customers),
      enrichUsers(designers)
    ]);

    res.json({ success: true, customers: customerData, designers: designerData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const assignLeadToDesigner = async (req, res) => {
  try {
    const { designerId } = req.body;
    const { leadId } = req.params;
    if (!designerId) return res.status(400).json({ message: "Designer ID required" });
    const designer = await User.findOne({ _id: designerId, role: "designer" });
    if (!designer) return res.status(404).json({ message: "Designer nahi mila" });
    const LeadGeneration = require("../../models/shared/LeadGeneration");
    const lead = await LeadGeneration.findByIdAndUpdate(
      leadId,
      { assignedDesigner: designerId, assignedAt: new Date(), status: "assigned" },
      { new: true }
    );
    if (!lead) return res.status(404).json({ message: "Lead nahi mili" });
    res.json({ message: "Lead assigned!", lead });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = {
  getDashboard, getAllUsers, getAllDesigners, getAllProjects,
  assignDesigner, unassignDesigner, assignLeadToDesigner,
  getAllDesignerFaqs, approveFaq, rejectFaq, deleteFaq,
  getWalletOverview,
  archiveDesignerFaqs, getArchivedFaqs ,
};
