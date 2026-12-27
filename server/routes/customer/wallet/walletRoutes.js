const express = require('express');
const router = express.Router();
const walletController = require('../../../controllers/wallet/walletController');
const {
  protect,
  isCustomer,
  isDesigner,
  isAdmin
} = require('../../../middleware/authMiddleware');
router.get('/details', protect, isCustomer, walletController.getWalletDetails);
router.post('/designer-first-project', protect, isAdmin, walletController.handleDesignerFirstProject);
router.post('/work-complete', protect, isAdmin, walletController.handleWorkOrderCompletion);
router.post('/checkout', protect, isCustomer, walletController.processCheckoutPayment);
module.exports = router;
