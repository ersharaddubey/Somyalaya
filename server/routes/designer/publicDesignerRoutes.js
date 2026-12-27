const express = require('express');
const router = express.Router();
const paginate = require('../../utils/paginate');
router.use(require('../../middleware/cacheMiddleware').publicCache(60));
const User = require('../../models/shared/userModel');
router.get('/', async (req, res) => {
  try {
    const designers = await paginate(req, res, User.find({
      role: 'designer',
      isActive: true,
      isApproved: { $ne: false }
    }).select('name city bio experience headline profileImage isVerified portfolio.services portfolio.galleryUrls projectsCompleted signatureStyle specialization featuredServices socials').sort({
      createdAt: -1
    }));
    // The directory card needs every item's services but only one cover image
    res.json(designers.map(d => {
      const { portfolio = [], ...card } = d.toObject({ flattenMaps: true });
      return {
        ...card,
        portfolio: portfolio.map(({ services, galleryUrls }, i) => ({ services, galleryUrls: i === 0 ? (galleryUrls || []).slice(0, 1) : [] }))
      };
    }));
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({
      message: 'Invalid ID format'
    });
    const designer = await User.findById(req.params.id).select('-password -email -phone -address -myReferralCode -referredBy');
    if (!designer || designer.role !== 'designer' || designer.isApproved === false || designer.isActive === false) return res.status(404).json({
      message: 'Designer not found'
    });
    res.json(designer);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});
module.exports = router;
