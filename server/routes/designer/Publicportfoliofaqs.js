const express = require('express');
const router  = express.Router();
const User    = require('../../models/shared/User');

router.get('/', async (req, res) => {
  try {
    const designers = await User.find(
      { role: 'designer', 'portfolio.faqs': { $elemMatch: { isApproved: true } } },
      { name: 1, portfolio: 1 }
    );

    const result = designers.flatMap(designer =>
      (designer.portfolio || []).map(portfolioItem => ({
        _id:          portfolioItem._id,
        designerId:   designer._id,
        designerName: designer.name,
        category:     portfolioItem.category,
        subCategory:  portfolioItem.subCategory,
        faqs:         (portfolioItem.faqs || []).filter(f => f.isApproved),
      })).filter(item => item.faqs.length > 0)
    );

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
