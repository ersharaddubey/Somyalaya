const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/shared/cityServicecontroller');

// Public
router.get('/public', ctrl.getPublicCities);
router.get('/public/:citySlug', ctrl.getPublicCity);

module.exports = router;
