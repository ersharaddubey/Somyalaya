import React from 'react';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-xl font-bold mb-3 text-ink">{title}</h2>
    <div className="text-sm leading-relaxed space-y-2 text-ink-soft">{children}</div>
  </div>
);

const Tag = ({ children }) => (
  <span className="inline-block px-2 py-0.5 rounded text-xs font-bold mr-2 bg-brand-soft text-brand">{children}</span>
);

const RefundPolicy = () => {
  return (
    <div className="min-h-screen px-6 py-16 pt-28 bg-bg text-ink">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-black tracking-tighter mb-2 text-ink">
          Refund Policy<span className="text-brand">.</span>
        </h1>
        <p className="text-xs mb-10 text-muted">Last updated: June 2025</p>

        <Section title="1. Overview">
          <p>Somyalaya facilitates payments between customers and designers. Refunds are governed by project milestone completion and dispute outcomes.</p>
        </Section>

        <Section title="2. Refund Eligibility">
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse mt-2">
              <thead>
                <tr className="border-b border-line">
                  <th className="text-left py-2 pr-4 font-semibold text-ink">Scenario</th>
                  <th className="text-left py-2 font-semibold text-ink">Refund</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr><td className="py-2 pr-4">Cancelled before designer assignment</td><td><Tag>100% Refund</Tag></td></tr>
                <tr><td className="py-2 pr-4">Cancelled within 24 hrs of assignment</td><td><Tag>100% Refund</Tag></td></tr>
                <tr><td className="py-2 pr-4">Cancelled after concept delivery</td><td><Tag>50% Refund</Tag></td></tr>
                <tr><td className="py-2 pr-4">Cancelled after final delivery</td><td><Tag>No Refund</Tag></td></tr>
                <tr><td className="py-2 pr-4">Designer fails to deliver on time</td><td><Tag>Full Refund</Tag></td></tr>
                <tr><td className="py-2 pr-4">Dispute resolved in customer's favour</td><td><Tag>Partial / Full</Tag></td></tr>
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="3. Non-Refundable Amounts">
          <p>Platform convenience fee (if applicable) is non-refundable in all cases.</p>
          <p>Payment gateway charges (Razorpay processing fee ~2%) are not refunded.</p>
        </Section>

        <Section title="4. Refund Process">
          <p>Approved refunds are credited back to the original payment method within <span className="font-semibold">5–7 business days</span>.</p>
          <p>To initiate a refund request, contact us at <a href="mailto:support@somyalaya.com" className="text-brand hover:underline">support@somyalaya.com</a> with your booking ID.</p>
        </Section>

        <Section title="5. Disputes">
          <p>If you believe a refund has been wrongly denied, you may raise a formal dispute within 14 days of payment. Somyalaya's decision after review is final.</p>
        </Section>

        <div className="mt-12 pt-8 border-t border-line text-xs text-center text-muted">
          © {new Date().getFullYear()} Somyalaya. All Rights Reserved.
        </div>
      </div>
    </div>
  );
};

export default RefundPolicy;
