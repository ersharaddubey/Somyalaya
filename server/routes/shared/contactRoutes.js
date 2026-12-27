const express = require('express');
const router = express.Router();
const { protect, isAdmin } = require('../../middleware/authMiddleware');
const { leadSubmissionLimiter } = require('../../middleware/rateLimiterMiddleware');
const {
  createInquiry,
  getInquiries,
  deleteInquiry
} = require('../../controllers/shared/contactController');

router.post('/', leadSubmissionLimiter, createInquiry);
router.get('/', protect, isAdmin, getInquiries);
router.delete('/:id', protect, isAdmin, deleteInquiry);

module.exports = router;