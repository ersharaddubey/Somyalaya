const express = require('express');
const router = express.Router();
const discoverController = require('../../controllers/shared/DiscoverController');

router.post('/ask', discoverController.askQuestion);

module.exports = router;
