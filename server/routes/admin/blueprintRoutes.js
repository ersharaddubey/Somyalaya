const express = require('express');
const router = express.Router();
const upload = require('../../middleware/uploadMiddleware');
const blueprintController = require('../../controllers/admin/blueprintController');

router.get('/', blueprintController.getAllBlueprints);
router.post('/', upload.single('image'), blueprintController.createBlueprint);
router.put('/:id', upload.single('image'), blueprintController.updateBlueprint);
router.delete('/:id', blueprintController.deleteBlueprint);

module.exports = router;
