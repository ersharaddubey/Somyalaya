const express = require('express');
const router = express.Router();
router.use(require('../../middleware/cacheMiddleware').publicCache(60));
const User = require('../../models/shared/userModel');

// GET /api/public/projects/:slug
// Finds the project by its stable slug (searches across ALL designers,
// since the project's own URL no longer carries the designer's id).
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const designer = await User.findOne({
      role: 'designer',
      isActive: true,
      'portfolio.slug': slug
    }).select('-password');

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