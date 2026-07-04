import React from 'react';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-white text-xl font-bold mb-3">{title}</h2>
    <div className="text-greycarmine/80 text-sm leading-relaxed space-y-2">{children}</div>
  </div>
);

const Designerpayout = () => {
  return (
    <div className="min-h-screen bg-obsidianplum px-6 py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-white text-4xl font-black tracking-tighter mb-2">
          Designer Payout<span className="text-creamypeach">.</span>
        </h1>
        <p className="text-greycarmine/60 text-xs mb-10">Last updated: June 2025</p>

        <Section title="1. Payout Overview">
          <p>Designer earnings on Somyalaya are calculated based on the project value agreed with the customer minus Somyalaya's platform commission.</p>
          <p>Payouts are processed after the customer confirms milestone completion or after the dispute window expires (48 hours post-delivery).</p>
        </Section>

        <Section title="2. Payout Schedule">
          <div className="bg-white/5 rounded-lg p-4 mt-2 space-y-3">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span>Milestone 1 (Concept Delivery)</span>
              <span className="text-creamypeach font-bold">30% of agreed fee</span>
            </div>
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span>Milestone 2 (Design Development)</span>
              <span className="text-creamypeach font-bold">40% of agreed fee</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Milestone 3 (Final Delivery)</span>
              <span className="text-creamypeach font-bold">30% of agreed fee</span>
            </div>
          </div>
          <p className="mt-3 text-xs opacity-60">Note: Milestone percentages may vary per project agreement. Above is the default structure.</p>
        </Section>

        <Section title="3. Payment Method">
          <p>Payouts are made to the bank account registered in your Designer Profile. Ensure your account details (account number, IFSC) are accurate.</p>
          <p>Somyalaya currently supports payouts via NEFT/IMPS. UPI payout support coming soon.</p>
        </Section>

        <Section title="4. Payout Processing Time">
          <p>Once a payout is triggered, funds are transferred within <span className="text-creamypeach font-semibold">3–5 business days</span>. Weekends and bank holidays may cause delays.</p>
        </Section>

        <Section title="5. Tax Deductions (TDS)">
          <p>As per Indian income tax regulations, TDS @ 1% (Section 194C) will be deducted on payments exceeding ₹30,000 per project. A TDS certificate will be provided quarterly.</p>
          <p>Designers are responsible for filing their own income tax returns based on their total professional income.</p>
        </Section>

        <Section title="6. Failed Payouts">
          <p>If a payout fails due to incorrect bank details, the amount is held in your Somyalaya Wallet. You will be notified via email and must update your bank details within 7 days.</p>
        </Section>

        <Section title="7. Minimum Payout Threshold">
          <p>The minimum payout amount is <span className="text-creamypeach font-semibold">₹500</span>. Earnings below this are carried forward to the next cycle.</p>
        </Section>

        <div className="mt-12 pt-8 border-t border-white/10 text-xs text-greycarmine/40 text-center">
          © {new Date().getFullYear()} Somyalaya. All Rights Reserved.
        </div>
      </div>
    </div>
  );
};

export default Designerpayout;
