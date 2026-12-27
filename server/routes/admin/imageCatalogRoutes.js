const router = require('express').Router();
const crypto = require('crypto');
const CatalogImage = require('../../models/shared/catalogImageModel');
const { protect, isAdmin } = require('../../middleware/authMiddleware');
const { normalize, clearMemory } = require('../../services/imageSearch');

router.use(protect, isAdmin);

const PRIORITY = { project: 3, licensed: 2, unsplash: 1 };
const fail = (res, err) => res.status(err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500)
  .json({ success: false, message: err.message });

router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (typeof req.query.query === 'string') filter.queries = normalize(req.query.query);
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const data = await CatalogImage.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 50).limit(50);
    res.json({ success: true, data });
  } catch (err) { fail(res, err); }
});

// Add an own-project or licensed image (URL from /api/upload).
router.post('/', async (req, res) => {
  try {
    const { source, url, alt, creditName, creditUrl, license, isIndian, queries } = req.body;
    if (!['project', 'licensed'].includes(source)) {
      return res.status(400).json({ success: false, message: 'source must be project or licensed' });
    }
    if (!license || !Array.isArray(queries) || !queries.length) {
      return res.status(400).json({ success: false, message: 'license and queries[] are required' });
    }
    const data = await CatalogImage.create({
      source, sourceId: crypto.randomUUID(), url, alt, creditName, creditUrl, license,
      isIndian: !!isIndian, queries: queries.map(normalize), priority: PRIORITY[source]
    });
    clearMemory();
    res.status(201).json({ success: true, data });
  } catch (err) { fail(res, err); }
});

router.patch('/:id', async (req, res) => {
  try {
    const update = {};
    for (const k of ['status', 'alt', 'isIndian', 'license', 'priority']) {
      if (req.body[k] !== undefined) update[k] = req.body[k];
    }
    const data = await CatalogImage.findByIdAndUpdate(req.params.id, update, { returnDocument: 'after', runValidators: true });
    if (!data) return res.status(404).json({ success: false, message: 'Not found' });
    clearMemory();
    res.json({ success: true, data });
  } catch (err) { fail(res, err); }
});

module.exports = router;
