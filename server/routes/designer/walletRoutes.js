const express = require('express');
const router = express.Router();
const walletController = require('../../controllers/wallet/walletController');
const {
  protect,
  isDesigner
} = require('../../middleware/authMiddleware');
router.get('/details', protect, isDesigner, walletController.getWalletDetails);
module.exports = router;
