const mongoose = require('mongoose');

// Pays the referrer once, when the referred customer makes their first payment.
module.exports = async function rewardReferral(customerId) {
  try {
    const Referral = mongoose.model('Referral'), Wallet = mongoose.model('Wallet'), Transaction = mongoose.model('Transaction');
    // Atomic claim: repeated webhooks or parallel payments cannot pay twice.
    const referral = await Referral.findOneAndUpdate(
      { referee: customerId, refereeRole: 'CUSTOMER', rewardDisbursed: false },
      { rewardDisbursed: true, status: 'COMPLETED' }
    );
    if (!referral) return;
    const wallet = await Wallet.findOneAndUpdate({ user: referral.referrer }, { $inc: { balance: 100 } }, { upsert: true, returnDocument: 'after' });
    await Transaction.create({
      wallet: wallet._id, user: referral.referrer, amount: 100, type: 'CREDIT',
      description: 'Referral bonus for inviting Customer', referenceType: 'REFERRAL_CUSTOMER',
      referredUser: customerId, expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    });
  } catch (err) {
    console.error('Referral reward failed:', String(customerId), err.message);
  }
};
