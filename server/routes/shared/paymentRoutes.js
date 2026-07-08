const express = require("express");
const router = express.Router();
const Cashfree = require("../../config/cashfreeConfig");
const Invoice = require("../../models/customer/invoiceModel");
router.post("/webhook", express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}), async (req, res) => {
  try {
    Cashfree.PGVerifyWebhookSignature(req.headers["x-webhook-signature"], req.rawBody.toString(), req.headers["x-webhook-timestamp"]);
    const orderId = req.body?.data?.order?.order_id;
    const paymentStatus = req.body?.data?.payment?.payment_status;
    const invoice = await Invoice.findOne({
      cashfreeOrderId: orderId
    });
    if (invoice) {
      invoice.status = paymentStatus === "SUCCESS" ? "paid" : "unpaid";
      if (paymentStatus === "SUCCESS") invoice.paidAt = new Date();
      await invoice.save();
    }
    console.log(`Webhook: order ${orderId} -> ${paymentStatus}`);
    res.status(200).send("OK");
  } catch (err) {
    console.log("Webhook verification failed:", err.message);
    res.status(400).send("Invalid signature");
  }
});
module.exports = router;
