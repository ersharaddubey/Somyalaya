const Invoice = require('../../models/customer/invoiceModel');
exports.createInvoice = async (req, res) => {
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
    const newInvoice = new Invoice({
      project: projectId,
      projectName,
      customer: customerId,
      designer: designerId,
      amount,
      dueDate,
      items
    });
    await newInvoice.save();
    res.status(201).json({
      success: true,
      message: "Invoice generated successfully",
      invoice: newInvoice
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};
exports.getAllInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find().populate("customer", "name email phone").populate("designer", "name email").sort({
      createdAt: -1
    });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};
