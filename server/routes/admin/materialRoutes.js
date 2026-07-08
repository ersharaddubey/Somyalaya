const express = require('express');
const router = express.Router();
const upload = require('../../middleware/uploadMiddleware');
const {
  getStagingMaterials,
  getMaterialsBySubCategory,
  createMaterial,
  updateMaterial,
  deleteMaterial
} = require('../../controllers/admin/materialController');
router.get('/staging', getStagingMaterials);
router.get('/filter/:subCategory', getMaterialsBySubCategory);
router.post('/staging', upload.single('image'), createMaterial);
router.patch('/staging/:id', upload.single('image'), updateMaterial);
router.delete('/staging/:id', deleteMaterial);
module.exports = router;
