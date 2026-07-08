const router = require("express").Router();
const { protect } = require("../../middleware/authMiddleware");

// सभी डिज़ाइनर कंट्रोलर फंक्शन्स को इम्पोर्ट किया
const {
  getDashboard,
  getMyProjects,
  getLeads,
  acceptLead,
  rejectLead,
  submitDesignLink, // 🔥 हमारा नया लिंक सबमिशन फंक्शन
  getMyQuotations,
  createQuotation,
  getAppointments,
  updateAppointment,
  getPayments,
  getInvoices,
  createInvoice,
  approveInvoice,
  rejectInvoice,
  getRevenue,
  getProfile,
  updateProfile,
  deleteProfile,
  getPortfolio,
  addPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
  updateDesignerInfo,
  getChatCustomers,
  getChatMessages,
  getAssignedRequests
} = require("../../controllers/designer/designerController");

// ----------------------------------------------------------------
// 📥 Leads & Dashboard Routes
// ----------------------------------------------------------------
router.get("/dashboard", protect, getDashboard);
router.get("/leads", protect, getLeads);
router.patch("/leads/:id/accept", protect, acceptLead);
router.patch("/leads/:id/reject", protect, rejectLead);
router.get("/assigned-requests", protect, getAssignedRequests);

// ----------------------------------------------------------------
// 📂 Projects & Design Link Presentation Flow
// ----------------------------------------------------------------
router.get("/projects", protect, getMyProjects);

/**
 * @route   PATCH /api/designer/projects/:id/submit-design-link
 * @desc    Designer updates Figma/Drive presentation link for Admin approval
 * @access  Private (Designer only)
 */
router.patch("/projects/:id/submit-design-link", protect, submitDesignLink);

// ----------------------------------------------------------------
// 📄 Quotations, Invoices & Payments Routes
// ----------------------------------------------------------------
router.get("/quotations", protect, getMyQuotations);
router.post("/quotations", protect, createQuotation);

router.get("/invoices", protect, getInvoices);
router.post("/invoices", protect, createInvoice);
router.patch("/invoices/:id/approve", protect, approveInvoice);
router.patch("/invoices/:id/reject", protect, rejectInvoice);

router.get("/payments", protect, getPayments);
router.get("/revenue", protect, getRevenue);

// ----------------------------------------------------------------
// 📅 Appointments & Profile Routes
// ----------------------------------------------------------------
router.get("/appointments", protect, getAppointments);
router.put("/appointments/:id", protect, updateAppointment);

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.delete("/profile", protect, deleteProfile);

// ----------------------------------------------------------------
// 💼 Portfolio Management Routes
// ----------------------------------------------------------------
router.get("/portfolio", protect, getPortfolio);
router.post("/portfolio", protect, addPortfolioItem);
router.put("/portfolio/:itemId", protect, updatePortfolioItem);
router.delete("/portfolio/:itemId", protect, deletePortfolioItem);
router.put("/info", protect, updateDesignerInfo);

// ----------------------------------------------------------------
// 💬 Chat & Messages Routes
// ----------------------------------------------------------------
router.get("/chat/customers", protect, getChatCustomers);
router.get("/chat/messages/:customerId", protect, getChatMessages);

module.exports = router;