const Wallet = require('../../models/customer/Wallet/walletModel');
const Transaction = require('../../models/customer/Wallet/transactionModel');
const Referral = require('../../models/customer/Wallet/referralModel');
const mongoose = require('mongoose');
exports.getWalletDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    let wallet = await Wallet.findOne({
      user: userId
    });
    if (!wallet) {
      wallet = await Wallet.create({
        user: userId,
        balance: 0
      });
    }
    const activeTransactions = await Transaction.find({
      wallet: wallet._id,
      type: 'CREDIT',
      isExpired: false,
      expiresAt: {
        $lt: new Date()
      }
    });
    for (const tx of activeTransactions) {
      // Claim first, so parallel requests cannot expire the same credit twice.
      const claimed = await Transaction.updateOne({ _id: tx._id, isExpired: false }, { isExpired: true });
      if (!claimed.modifiedCount) continue;
      wallet = await Wallet.findByIdAndUpdate(wallet._id, [{
        $set: { balance: { $max: [0, { $subtract: ["$balance", tx.amount] }] } }
      }], { returnDocument: "after", updatePipeline: true });
    }
    const history = await Transaction.find({
      wallet: wallet._id
    }).sort({
      createdAt: -1
    });
    const discountAvailable = await Referral.exists({
      referrer: userId,
      extraDiscountApplicable: true,
      extraDiscountUsed: false
    });
    const userDetails = await mongoose.model("User").findById(userId).select("myReferralCode");
    return res.status(200).json({
      success: true,
      balance: wallet.balance,
      extraTenPercentDiscount: !!discountAvailable,
      referralCode: userDetails?.myReferralCode,
      history
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
exports.handleRegistrationReferral = async (req, res) => {
  try {
    const {
      referralCode,
      refereeId,
      refereeRole
    } = req.body;
    const User = mongoose.model('User');
    const referrer = await User.findOne({
      myReferralCode: referralCode
    });
    if (!referrer) return res.status(400).json({
      success: false,
      message: "Invalid Referral Code"
    });
    const existingReferral = await Referral.findOne({
      referee: refereeId
    });
    if (existingReferral) return res.status(400).json({
      success: false,
      message: "User already referred"
    });
    const newReferral = await Referral.create({
      referrer: referrer._id,
      referee: refereeId,
      refereeRole: refereeRole,
      status: refereeRole === 'CUSTOMER' ? 'COMPLETED' : 'PENDING'
    });
    if (refereeRole === 'CUSTOMER') {
      let referrerWallet = await Wallet.findOne({
        user: referrer._id
      });
      if (!referrerWallet) referrerWallet = await Wallet.create({
        user: referrer._id
      });
      referrerWallet.balance += 100;
      await referrerWallet.save();
      await Transaction.create({
        wallet: referrerWallet._id,
        user: referrer._id,
        amount: 100,
        type: 'CREDIT',
        description: `Referral bonus for inviting Customer`,
        referenceType: 'REFERRAL_CUSTOMER',
        referredUser: refereeId,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      });
      newReferral.rewardDisbursed = true;
      await newReferral.save();
    }
    return res.status(201).json({
      success: true,
      message: "Referral handled successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
exports.handleDesignerFirstProject = async (req, res) => {
  try {
    const {
      designerId
    } = req.body;
    const referral = await Referral.findOne({
      referee: designerId,
      refereeRole: 'DESIGNER',
      status: 'PENDING'
    });
    if (!referral) return res.status(400).json({
      success: false,
      message: "No pending referral found for this designer"
    });
    referral.status = 'COMPLETED';
    let referrerWallet = await Wallet.findOne({
      user: referral.referrer
    });
    if (!referrerWallet) referrerWallet = await Wallet.create({
      user: referral.referrer
    });
    referrerWallet.balance += 250;
    await referrerWallet.save();
    await Transaction.create({
      wallet: referrerWallet._id,
      user: referral.referrer,
      amount: 250,
      type: 'CREDIT',
      description: `Referral bonus for Designer adding first project`,
      referenceType: 'REFERRAL_DESIGNER',
      referredUser: designerId,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    });
    referral.rewardDisbursed = true;
    await referral.save();
    return res.status(200).json({
      success: true,
      message: "Designer referral reward processed!"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
exports.handleWorkOrderCompletion = async (req, res) => {
  try {
    const {
      userId
    } = req.body;
    const referral = await Referral.findOne({
      referee: userId,
      status: 'COMPLETED'
    });
    if (referral && !referral.extraDiscountApplicable) {
      referral.extraDiscountApplicable = true;
      await referral.save();
    }
    return res.status(200).json({
      success: true,
      message: "Work order tracked, extra bonus unlocked if applicable"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
exports.processCheckoutPayment = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      totalBill
    } = req.body;
    if (typeof totalBill !== "number" || !Number.isFinite(totalBill) || totalBill <= 0) {
      return res.status(400).json({ success: false, message: "Invalid totalBill" });
    }
    let finalBill = totalBill;
    let discountAppliedAmount = 0;
    const referralDiscount = await Referral.findOneAndUpdate({
      referrer: userId,
      extraDiscountApplicable: true,
      extraDiscountUsed: false
    }, { extraDiscountUsed: true });
    if (referralDiscount) {
      discountAppliedAmount = totalBill * 0.10;
      finalBill -= discountAppliedAmount;
    }
    // One atomic update: read and deduct cannot be split by another request.
    const before = await Wallet.findOneAndUpdate({
      user: userId,
      balance: { $gt: 0 }
    }, [{
      $set: { balance: { $max: [0, { $subtract: ["$balance", finalBill] }] } }
    }], { returnDocument: "before", updatePipeline: true });
    let walletDeduction = 0;
    if (before) {
      walletDeduction = Math.min(before.balance, finalBill);
      finalBill -= walletDeduction;
      await Transaction.create({
        wallet: before._id,
        user: userId,
        amount: walletDeduction,
        type: 'DEBIT',
        description: `Wallet balance adjusted during interior project booking`,
        referenceType: 'BOOKING_PAYMENT',
        expiresAt: new Date()
      });
    }
    return res.status(200).json({
      success: true,
      originalBill: totalBill,
      tenPercentDiscountAmount: discountAppliedAmount,
      walletAmountDeducted: walletDeduction,
      finalPayableAmount: finalBill
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
