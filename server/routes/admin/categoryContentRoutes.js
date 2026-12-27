const express = require('express');
const router = express.Router();
const { protect, isAdmin } = require('../../middleware/authMiddleware');
const { publicCache } = require('../../middleware/cacheMiddleware');
const categoryContentController = require('../../controllers/admin/categoryContentController');
router.get('/:key', publicCache(60), categoryContentController.getCategoryContent);
router.post('/upsert', protect, isAdmin, categoryContentController.upsertCategoryContent);
module.exports = router;
