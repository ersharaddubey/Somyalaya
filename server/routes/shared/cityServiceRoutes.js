const express = require('express');
const router = express.Router();
router.use(require('../../middleware/cacheMiddleware').publicCache(60));
const ctrl = require('../../controllers/shared/cityServiceController');
router.get('/public', ctrl.getPublicCities);
router.get('/public/:citySlug', ctrl.getPublicCity);
module.exports = router;
