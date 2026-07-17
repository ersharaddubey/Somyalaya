const express = require('express');
const router = express.Router();
const {
  suggestQuestions,
  discoverController
} = require("../../controllers/shared/discoverController");
if (typeof discoverController?.askQuestion !== 'function') {
  console.error('[discoverRoutes] ❌ discoverController.askQuestion is not a function. Check DiscoverController.js exports.');
}
if (typeof suggestQuestions !== 'function' && typeof discoverController?.suggest !== 'function') {
  console.error('[discoverRoutes] ❌ Neither suggestQuestions nor discoverController.suggest is a function. Check DiscoverController.js exports.');
}
router.post('/ask', discoverController.askQuestion);
router.get('/suggest', suggestQuestions || discoverController.suggest);
module.exports = router;
