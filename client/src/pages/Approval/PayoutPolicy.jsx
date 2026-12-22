import React from 'react';

const Section = ({ title, children }) => (
  <div className="mb-10 pl-4 border-l-2 border-brand/30">
    <h2 className="text-xl font-bold mb-3 text-ink">{title}</h2>
    <div className="text-sm leading-relaxed space-y-2 text-ink-soft">{children}</div>
  </div>
);

const PayoutPolicy = () => {
  return (
    <div className="min-h-screen px-6 py-16 pt-28 bg-bg text-ink">
      <div className="max-w-3xl mx-auto bg-surface border border-line rounded-2xl shadow-sm p-8 md:p-12">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand mb-2">Legal</p>
        <h1 className="text-4xl font-black tracking-tighter mb-2 text-ink">
          Payout Policy<span className="text-brand">.</span>
        </h1>
        <p className="text-xs mb-10 text-muted">Last updated: June 2025</p>

        <Section title="1. Scope">
          <p>This Payout Policy governs how and when all monetary disbursements are made on Somyalaya — to designers, referral partners, and wallet cashback credits to customers.</p>
        </Section>

        <Section title="2. Payout Triggers">
          <p>A payout is initiated when any of the following events occur:</p>
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>Customer marks a project milestone as complete</li>
            <li>48-hour auto-approval window lapses without customer dispute</li>
            <li>Admin manually approves a payout after dispute resolution</li>
            <li>Referral reward is unlocked after referred user's first successful payment</li>
          </ul>
        </Section>

        <Section title="3. Payout Holds">
          <p>Payouts may be placed on hold in the following situations:</p>
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>Active dispute on the related project</li>
            <li>Suspicious activity flagged by our fraud detection system</li>
            <li>Missing or invalid bank account details in designer profile</li>
            <li>Designer account under review by Somyalaya admin</li>
          </ul>
          <p className="mt-2">Held payouts will be released within 7 business days of the hold being resolved.</p>
        </Section>

        <Section title="4. Wallet Credits">
          <p>Customer cashback, referral rewards, and platform credits are added to the Somyalaya Wallet. Wallet balance can be used towards future project payments on the platform.</p>
          <p>Wallet credits are non-transferable and cannot be withdrawn as cash.</p>
        </Section>

        <Section title="5. Currency">
          <p>All payouts are in Indian Rupees (INR). International payments are not supported at this time.</p>
        </Section>

        <Section title="6. Payout Disputes">
          <p>If you believe a payout is incorrect or missing, raise a ticket at <a href="mailto:payouts@somyalaya.com" className="text-brand font-semibold hover:underline">payouts@somyalaya.com</a> within 14 days of the expected payout date with your project ID and payment reference.</p>
        </Section>

        <Section title="7. Policy Changes">
          <p>Somyalaya reserves the right to modify payout timelines, thresholds, or methods with 7 days' prior notice communicated via email or platform notification.</p>
        </Section>

        <div className="mt-12 pt-8 border-t border-line text-xs text-center text-muted">
          © {new Date().getFullYear()} Somyalaya. All Rights Reserved.
        </div>
      </div>
    </div>
  );
};

export default PayoutPolicy;
