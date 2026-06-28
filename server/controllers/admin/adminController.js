const User        = require("../../models/shared/User");
const Project     = require("../../models/shared/Project");
const Quotation   = require("../../models/designer/Quotation");
const Payment     = require("../../models/shared/Payment");
const Invoice     = require("../../models/customer/Invoice");
const Appointment = require("../../models/shared/Appointment");
const Wallet      = require("../../models/customer/Wallet/Wallet");
const Transaction = require("../../models/customer/Wallet/Transaction");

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

const getAllDesignerFaqs = async (req, res) => {
  try {
    const designers = await User.find(
      { role: "designer", "portfolio.0": { $exists: true } },
      { name: 1, portfolio: 1 }
    );
    const result = designers
      .map(designer =>
        (designer.portfolio || [])
          .filter(item => item.faqs && item.faqs.length > 0)
          .map(item => ({
            _id:          item._id,
            designerId:   designer._id,
            designerName: designer.name,
            category:     item.category,
            subCategory:  item.subCategory,
            faqs:         item.faqs,
          }))
      )
      .flat();
    res.json(result);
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
  getWalletOverview
};
