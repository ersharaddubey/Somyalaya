const express = require('express');
const router = express.Router();
const paginate = require('../../utils/paginate');
router.use(require('../../middleware/cacheMiddleware').publicCache(60));
const ensureSlug = require('../../utils/designerSlug');
const User = require('../../models/shared/userModel');
router.get('/', async (req, res) => {
  try {
    const designers = await paginate(req, res, User.find({
      role: 'designer',
      isActive: true,
      isApproved: { $ne: false }
    }).select('slug name city bio experience headline profileImage isVerified portfolio.services portfolio.galleryUrls projectsCompleted signatureStyle specialization featuredServices socials').sort({
      createdAt: -1
    }));
    for (const d of designers) await ensureSlug(d);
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
    // Old links carry the database id, new ones the designer's name
    const key = req.params.id;
    const filter = mongoose.isValidObjectId(key) && key.length === 24 ? { _id: key } : { slug: key.toLowerCase() };
    const designer = await User.findOne(filter).select('-password -email -phone -address -myReferralCode -referredBy');
    if (!designer || designer.role !== 'designer' || designer.isApproved === false || designer.isActive === false) return res.status(404).json({
      message: 'Designer not found'
    });
    await ensureSlug(designer);
    res.json(designer);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});
module.exports = router;
