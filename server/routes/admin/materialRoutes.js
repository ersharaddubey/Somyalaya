const express = require('express');
const router = express.Router();
const { protect, isAdmin } = require('../../middleware/authMiddleware');
const { publicCache } = require('../../middleware/cacheMiddleware');
const upload = require('../../middleware/uploadMiddleware');
const {
  getStagingMaterials,
  getMaterialsBySubCategory,
  createMaterial,
  updateMaterial,
  deleteMaterial
} = require('../../controllers/admin/materialController');
router.get('/staging', publicCache(60), getStagingMaterials);
router.get('/filter/:subCategory', publicCache(60), getMaterialsBySubCategory);
router.post('/staging', protect, isAdmin, upload.single('image'), createMaterial);
router.patch('/staging/:id', protect, isAdmin, upload.single('image'), updateMaterial);
router.delete('/staging/:id', protect, isAdmin, deleteMaterial);
module.exports = router;
