const express = require("express");
const router = express.Router();
const Invoice = require("../../models/customer/Invoice");
const { protect, isCustomer } = require("../../middleware/authMiddleware");

router.get("/invoices", protect, isCustomer, async (req, res) => {
  try {
    const customerInvoices = await Invoice.find({ customer: req.user.id }).populate("designer", "name").sort({ createdAt: -1 });
    res.json(customerInvoices);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get("/invoices/:id/download", protect, isCustomer, async (req, res) => {
  try {
    // FIX (IDOR): sirf apna hi invoice download kar sake, dusre customer ka nahi
    const invoice = await Invoice.findOne({ _id: req.params.id, customer: req.user.id })
      .populate("customer", "name email")
      .populate("designer", "name");
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });
    const invoiceContent = `INVOICE\nInvoice Number: ${invoice.invoiceNumber}\nDate: ${new Date(invoice.createdAt).toLocaleDateString()}\nStatus: ${invoice.status.toUpperCase()}\nCustomer: ${invoice.customer?.name}\nDesigner: ${invoice.designer?.name}\nProject: ${invoice.projectName}\n\nItems:\n${invoice.items.map(item => `- ${item.name}: INR ${item.price}`).join("\n")}\n\nTotal: INR ${invoice.amount}`;
    res.setHeader("Content-Type", "text/plain");
    res.setHeader("Content-Disposition", `attachment; filename=invoice-${invoice.invoiceNumber}.txt`);
    return res.send(invoiceContent);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get("/warranties", protect, isCustomer, async (req, res) => {
  try {
    const invoices = await Invoice.find({
      customer: req.user.id,
      status: { $in: ["paid", "partial", "unpaid"] },
    })
      .populate("designer", "name")
      .sort({ createdAt: -1 });

    const parseDurationToMs = (duration) => {
      if (!duration) return null;
      const match = String(duration).trim().match(/^(\d+(?:\.\d+)?)\s*(day|week|month|year)s?$/i);
      if (!match) return null;
      const value = parseFloat(match[1]);
      const unit = match[2].toLowerCase();
      const MS = {
        day: 24 * 60 * 60 * 1000,
        week: 7 * 24 * 60 * 60 * 1000,
        month: 30 * 24 * 60 * 60 * 1000,
        year: 365 * 24 * 60 * 60 * 1000,
      };
      return value * MS[unit];
    };

    const warranties = [];

    for (const inv of invoices) {
      const purchaseDate = inv.createdAt;
      for (const item of inv.items) {
        if (!item.warrantyDuration)
          continue;

        const durationMs = parseDurationToMs(item.warrantyDuration);
        const expiryDate = durationMs ? new Date(purchaseDate.getTime() + durationMs) : null;
        const isActive = expiryDate ? expiryDate.getTime() > Date.now() : null;

        warranties.push({
          itemId: item._id,
          itemName: item.name,
          price: item.price,
          warrantyDuration: item.warrantyDuration,
          purchaseDate,
          expiryDate,
          status: isActive === null ? "unknown" : (isActive ? "active" : "expired"),
          invoiceId: inv._id,
          invoiceNumber: inv.invoiceNumber,
          projectName: inv.projectName,
          designerName: inv.designer?.name || null,
        });
      }
    }

    res.json(warranties);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;