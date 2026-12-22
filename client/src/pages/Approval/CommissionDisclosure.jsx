import React from 'react';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-xl font-bold mb-3 text-ink">{title}</h2>
    <div className="text-sm leading-relaxed space-y-2 text-ink-soft">{children}</div>
  </div>
);

const CommissionDisclosure = () => {
  return (
    <div className="min-h-screen px-6 py-16 pt-28 bg-bg text-ink">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-black tracking-tighter mb-2 text-ink">
          Commission Disclosure<span className="text-brand">.</span>
        </h1>
        <p className="text-xs mb-10 text-muted">Last updated: June 2025</p>

        <Section title="1. What Is a Platform Commission?">
          <p>Somyalaya charges a platform commission on every project completed through the platform. This commission covers matchmaking, payment infrastructure, dispute resolution, and ongoing platform maintenance.</p>
        </Section>

        <Section title="2. Commission Structure">
          <div className="bg-surface-soft border border-line rounded-lg p-4 mt-2 space-y-3">
            <div className="flex justify-between items-center border-b border-line pb-3">
              <div>
                <p className="font-semibold text-ink">Standard Project</p>
                <p className="text-xs text-muted">All verified designers</p>
              </div>
              <span className="font-bold text-lg text-brand">15%</span>
            </div>
            <div className="flex justify-between items-center border-b border-line pb-3">
              <div>
                <p className="font-semibold text-ink">Premium / Featured Designer</p>
                <p className="text-xs text-muted">Top-rated badge holders</p>
              </div>
              <span className="font-bold text-lg text-brand">18%</span>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold text-ink">First Project (New Designer)</p>
                <p className="text-xs text-muted">First 3 projects on platform</p>
              </div>
              <span className="font-bold text-lg text-brand">10%</span>
            </div>
          </div>
          <p className="text-xs text-muted mt-2">Commission is calculated on the total project fee agreed between customer and designer before GST.</p>
        </Section>

        <Section title="3. GST on Commission">
          <p>GST @ 18% is applicable on the Somyalaya platform commission as per Indian tax law. This is deducted from the designer's payout, not charged separately to the customer.</p>
          <p>Example: Project Fee = ₹10,000 | Commission (15%) = ₹1,500 | GST on Commission = ₹270 | Designer Receives = ₹8,230</p>
        </Section>

        <Section title="4. No Hidden Charges">
          <p>Customers are not charged any separate commission or platform fee. The price quoted by the designer is the price the customer pays.</p>
          <p>Somyalaya's commission is entirely borne by the designer from their project earnings.</p>
        </Section>

        <Section title="5. Commission Deduction Timing">
          <p>Commission is deducted at the time of each milestone payout. Designers can see the exact commission breakdown in their Designer Dashboard under the Earnings section.</p>
        </Section>

        <Section title="6. Commission Changes">
          <p>Somyalaya may revise commission rates with a minimum of 30 days' prior notice. Existing projects at the time of notice will continue at the old rate until completion.</p>
          <p>For questions, contact <a href="mailto:accounts@somyalaya.com" className="text-brand hover:underline">accounts@somyalaya.com</a></p>
        </Section>

        <div className="mt-12 pt-8 border-t border-line text-xs text-center text-muted">
          © {new Date().getFullYear()} Somyalaya. All Rights Reserved.
        </div>
      </div>
    </div>
  );
};

export default CommissionDisclosure;
