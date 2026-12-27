const router = require('express').Router();
const { searchImages } = require('../../services/imageSearch');
const { publicCache } = require('../../middleware/cacheMiddleware');
const { imageSearchLimiter } = require('../../middleware/rateLimiterMiddleware');

router.get('/search', imageSearchLimiter, publicCache(3600), async (req, res) => {
  const { query, perPage } = req.query;
  if (typeof query !== 'string' || !query.trim()) {
    return res.status(400).json({ success: false, message: 'Query is required' });
  }
  try {
    return res.json({ success: true, results: await searchImages(query, perPage) });
  } catch (err) {
    console.error('Image search error:', err.message);
    res.set('Cache-Control', 'no-store');
    return res.status(502).json({ success: false, message: 'Failed to fetch images' });
  }
});

module.exports = router;
