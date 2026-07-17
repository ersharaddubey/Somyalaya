const express = require('express');
const router = express.Router();
const walletController = require('../../../controllers/wallet/walletController');
const {
  protect,
  isCustomer,
  isDesigner
} = require('../../../middleware/authMiddleware');
router.get('/details', protect, isCustomer, walletController.getWalletDetails);
router.post('/register-referral', protect, walletController.handleRegistrationReferral);
router.post('/designer-first-project', protect, walletController.handleDesignerFirstProject);
router.post('/work-complete', protect, walletController.handleWorkOrderCompletion);
router.post('/checkout', protect, isCustomer, walletController.processCheckoutPayment);
module.exports = router;
