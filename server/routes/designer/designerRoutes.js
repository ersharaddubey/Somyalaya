const express = require("express");
const router = express.Router();

// =========================================================
// 📥 कंट्रोलर इम्पोर्ट (सही रिलेटिव पाथ के साथ)
// =========================================================
const {
  getDashboard,
  getMyProjects,
  getLeads,
  acceptLead,
  rejectLead,
  submitDesignLink, 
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

// =========================================================
// 🔒 मिडलवेयर इम्पोर्ट
// =========================================================
const { protect, isDesigner } = require("../../middleware/authMiddleware");
router.use(protect, isDesigner);
// यदि आपके पास मल्टीपार्ट डेटा (इमेज अपलोड) के लिए मिडलवेयर है, तो उसे यहाँ इम्पोर्ट कर सकते हैं
// const upload = require("../../middleware/uploadMiddleware"); 

// 💡 बार-बार हर राउट में 'protect' लिखने के बजाय, आप चाहें तो यहाँ router.use(protect) भी लगा सकते हैं।
// अभी के लिए आपके ओरिजिनल स्ट्रक्चर के हिसाब से इसे हर राउट में इनलाइन रखा गया है।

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
router.put("/appointments/:id/status", protect, updateAppointment);

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile); // 👈 प्रोफाइल अपडेट (Base64/Text fields) के लिए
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