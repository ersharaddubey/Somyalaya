const express = require('express');
const router  = express.Router();
const User    = require('../../models/shared/User');

router.get('/', async (req, res) => {
  try {
    const result = await User.aggregate([
      { $match: { role: 'designer', 'portfolio.faqs.isApproved': true } },
      { $unwind: '$portfolio' },
      { $match: { 'portfolio.faqs.isApproved': true } },
      {
        $project: {
          _id: 0,
          designerId: '$_id',
          designerName: '$name',
          portfolioId: '$portfolio._id',
          category: '$portfolio.category',
          subCategory: '$portfolio.subCategory',
          faqs: {
            $filter: {
              input: '$portfolio.faqs',
              as: 'faq',
              cond: { $eq: ['$$faq.isApproved', true] }
            }
          }
        }
      },
      { $limit: 100 } // testing ke liye safe cap — production mein pagination lagayenge
    ]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;