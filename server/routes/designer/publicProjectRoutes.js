const express = require('express');
const router = express.Router();
router.use(require('../../middleware/cacheMiddleware').publicCache(60));
const User = require('../../models/shared/userModel');

// Slugs only, for the sitemap.
router.get('/', async (req, res) => {
  try {
    const rows = await User.aggregate([
      { $match: { role: 'designer', isActive: true, isApproved: { $ne: false } } }, { $unwind: '$portfolio' },
      { $match: { 'portfolio.slug': { $nin: ['', null] } } },
      { $project: { _id: 0, slug: '$portfolio.slug' } }, { $limit: 5000 }
    ]);
    res.json(rows);
  } catch {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// GET /api/public/projects/:slug
// Finds the project by its stable slug (searches across ALL designers,
// since the project's own URL no longer carries the designer's id).
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const designer = await User.findOne({
      role: 'designer',
      isActive: true,
      isApproved: { $ne: false },
      'portfolio.slug': slug
    }).select('name city headline bio experience avatar profileImage specialization signatureStyle socials isVerified portfolio');

    if (!designer) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const project = designer.portfolio.find(item => item.slug === slug);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const projectIndex = designer.portfolio.findIndex(item => item.slug === slug);

    res.json({
      designer,
      project,
      projectIndex
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;