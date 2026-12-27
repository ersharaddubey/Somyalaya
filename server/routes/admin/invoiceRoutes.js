const express = require("express");
const router = express.Router();
const { protect, isAdmin } = require('../../middleware/authMiddleware');
router.use(protect, isAdmin);
const Invoice = require('../../models/customer/invoiceModel');
const Project = require('../../models/shared/projectModel');
router.get("/projects", async (req, res) => {
  try {
    const projects = await Project.find({}, '_id name customer designer');
    res.json(projects);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});
router.get("/", async (req, res) => {
  try {
    const invoices = await Invoice.find().populate("customer", "name email").populate("designer", "name email").sort({
      createdAt: -1
    });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});
router.post("/create", async (req, res) => {
  try {
    const {
      projectId,
      projectName,
      customerId,
      designerId,
      amount,
      dueDate,
      items
    } = req.body;
    const invoice = new Invoice({
      project: projectId,
      projectName,
      customer: customerId,
      designer: designerId,
      amount,
      dueDate,
      items
    });
    await invoice.save();
    res.status(201).json(invoice);
  } catch (err) {
    res.status(400).json({
      message: err.message
    });
  }
});
module.exports = router;
