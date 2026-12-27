const express = require('express');
const router = express.Router();
router.use(require('../../middleware/cacheMiddleware').publicCache(60));
const User = require('../../models/shared/userModel');
router.get('/', async (req, res) => {
  try {
    const {
      category,
      subCategory
    } = req.query;
    const designers = await User.find({
      role: 'designer',
      isActive: true,
      isApproved: { $ne: false },
      'portfolio.0': {
        $exists: true
      }
    }, {
      name: 1,
      profileImage: 1,
      city: 1,
      portfolio: 1
    });
    let allItems = [];
    designers.forEach(designer => {
      (designer.portfolio || []).forEach(item => {
        allItems.push({
          ...item.toObject(),
          designerName: designer.name,
          designerAvatar: designer.profileImage,
          designerCity: designer.city,
          designerId: designer._id
        });
      });
    });
    if (category) allItems = allItems.filter(item => item.category?.toLowerCase() === category.toLowerCase());
    if (subCategory) allItems = allItems.filter(item => item.subCategory?.toLowerCase() === subCategory.toLowerCase());
    res.json(allItems);
  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});
module.exports = router;
