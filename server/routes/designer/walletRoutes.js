const express = require('express');
const router = express.Router();
const walletController = require('../../controllers/wallet/walletController');
const {
  protect,
  isDesigner
} = require('../../middleware/authMiddleware');
router.get('/details', protect, isDesigner, walletController.getWalletDetails);
router.post('/register-referral', walletController.handleRegistrationReferral);
router.post('/designer-first-project', walletController.handleDesignerFirstProject);
router.post('/work-complete', walletController.handleWorkOrderCompletion);
module.exports = router;
