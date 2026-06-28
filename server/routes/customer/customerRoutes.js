const express = require("express");
const router = express.Router();
const { protect, isCustomer } = require("../../middleware/authMiddleware");
const { getDashboard, getProfile, updateProfile, getProjects, createProject, getQuotations, respondToQuotation, getPayments, getPendingPayments, createRazorpayOrder, verifyPayment, getInvoices, downloadInvoice, getChatDesigners, getChatMessages, getDesignersList } = require("../../controllers/customer/customerController");
const { getMyLeads } = require("../../controllers/shared/leadGenerationController");

router.get("/dashboard",              protect, isCustomer, getDashboard);
router.get("/profile",                protect, isCustomer, getProfile);
router.put("/profile",                protect, isCustomer, updateProfile);
router.get("/projects",               protect, isCustomer, getProjects);
router.post("/projects",              protect, isCustomer, createProject);
router.get("/leads",                  protect, isCustomer, getMyLeads);  
router.get("/designers/list",         protect, isCustomer, getDesignersList);
router.get("/quotations",             protect, isCustomer, getQuotations);
router.put("/quotations/:id/:action", protect, isCustomer, respondToQuotation);
router.get("/payments",               protect, isCustomer, getPayments);
router.get("/payments/pending",       protect, isCustomer, getPendingPayments);
router.post("/payments/create-order", protect, isCustomer, createRazorpayOrder);
router.post("/payments/verify",       protect, isCustomer, verifyPayment);
router.get("/invoices",               protect, isCustomer, getInvoices);
router.get("/invoices/:id/download",  protect, isCustomer, downloadInvoice);
router.get("/chat/designers",         protect, isCustomer, getChatDesigners);
router.get("/chat/:designerId",       protect, isCustomer, getChatMessages);

module.exports = router;
