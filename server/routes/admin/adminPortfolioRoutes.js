const express = require("express");
const router  = express.Router();
const { protect, isAdmin } = require("../../middleware/authMiddleware");
const {
  getAllDesignerFaqs,
  approveFaq,
  rejectFaq,
  deleteFaq,
  getArchivedFaqs,   // 👈 add karo
} = require("../../controllers/admin/adminController");

router.get("/faqs", protect, isAdmin, getAllDesignerFaqs);
router.get("/faqs/archived", protect, isAdmin, getArchivedFaqs);   // 👈 adminController. hata diya

router.patch("/:portfolioId/faqs/:faqIdx/approve", protect, isAdmin, approveFaq);
router.patch("/:portfolioId/faqs/:faqIdx/reject",  protect, isAdmin, rejectFaq);
router.delete("/:portfolioId/faqs/:faqIdx", protect, isAdmin, deleteFaq);

module.exports = router;