const express = require("express");
const router = express.Router();
const { protect, isDesigner } = require("../../middleware/authMiddleware");

const {
  getDashboard, getMyProjects, getLeads, acceptLead, rejectLead,
  getMyQuotations, createQuotation, getAppointments, updateAppointment,
  getPayments, getInvoices, createInvoice, approveInvoice, rejectInvoice,
  getRevenue, getProfile, updateProfile, deleteProfile, getPortfolio, addPortfolioItem,
  updatePortfolioItem, deletePortfolioItem, updateDesignerInfo,
  getChatCustomers, getChatMessages, getAssignedRequests,
} = require("../../controllers/designer/designerController");

router.get("/dashboard",               protect, isDesigner, getDashboard);
router.get("/projects",                protect, isDesigner, getMyProjects);
router.get("/leads",                   protect, isDesigner, getLeads);
router.patch("/leads/:id/accept",      protect, isDesigner, acceptLead);
router.patch("/leads/:id/reject",      protect, isDesigner, rejectLead);
router.get("/assigned-requests",       protect, isDesigner, getAssignedRequests);
router.get("/revenue",                 protect, isDesigner, getRevenue);
router.get("/appointments",            protect, isDesigner, getAppointments);
router.put("/appointments/:id/status", protect, isDesigner, updateAppointment);
router.get("/quotations",              protect, isDesigner, getMyQuotations);
router.post("/quotations",             protect, isDesigner, createQuotation);
router.get("/invoices",                protect, isDesigner, getInvoices);
router.post("/invoices",               protect, isDesigner, createInvoice);
router.patch("/invoices/:id/approve",  protect, isDesigner, approveInvoice);
router.patch("/invoices/:id/reject",   protect, isDesigner, rejectInvoice);
router.get("/payments",                protect, isDesigner, getPayments);
router.get("/profile",                 protect, isDesigner, getProfile);
router.put("/profile",                 protect, isDesigner, updateProfile);
router.delete("/profile",              protect, isDesigner, deleteProfile);
router.put("/designer-info",           protect, isDesigner, updateDesignerInfo);
router.get("/portfolio",               protect, isDesigner, getPortfolio);
router.post("/portfolio",              protect, isDesigner, addPortfolioItem);
router.put("/portfolio/:itemId",       protect, isDesigner, updatePortfolioItem);
router.delete("/portfolio/:itemId",    protect, isDesigner, deletePortfolioItem);
router.get("/chat/customers",          protect, isDesigner, getChatCustomers);
router.get("/chat/:customerId",        protect, isDesigner, getChatMessages);

module.exports = router;
