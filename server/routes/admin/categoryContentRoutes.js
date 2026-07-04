const express = require('express');
const router = express.Router();
const categoryContentController = require('../../controllers/admin/categoryContentController');

router.get('/:key', categoryContentController.getCategoryContent);
router.post('/upsert', categoryContentController.upsertCategoryContent);

module.exports = router;
