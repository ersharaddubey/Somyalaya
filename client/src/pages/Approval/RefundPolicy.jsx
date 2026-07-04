import React from 'react';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-white text-xl font-bold mb-3">{title}</h2>
    <div className="text-greycarmine/80 text-sm leading-relaxed space-y-2">{children}</div>
  </div>
);

const Tag = ({ color, children }) => (
  <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold mr-2 ${color}`}>{children}</span>
);

const RefundPolicy = () => {
  return (
    <div className="min-h-screen bg-obsidianplum px-6 py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-white text-4xl font-black tracking-tighter mb-2">
          Refund Policy<span className="text-creamypeach">.</span>
        </h1>
        <p className="text-greycarmine/60 text-xs mb-10">Last updated: June 2025</p>

        <Section title="1. Overview">
          <p>Somyalaya facilitates payments between customers and designers. Refunds are governed by project milestone completion and dispute outcomes.</p>
        </Section>

        <Section title="2. Refund Eligibility">
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse mt-2">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-2 pr-4 text-white font-semibold">Scenario</th>
                  <th className="text-left py-2 text-white font-semibold">Refund</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                <tr><td className="py-2 pr-4">Cancelled before designer assignment</td><td><Tag color="bg-green-800/40 text-green-300">100% Refund</Tag></td></tr>
                <tr><td className="py-2 pr-4">Cancelled within 24 hrs of assignment</td><td><Tag color="bg-green-800/40 text-green-300">100% Refund</Tag></td></tr>
                <tr><td className="py-2 pr-4">Cancelled after concept delivery</td><td><Tag color="bg-yellow-800/40 text-yellow-300">50% Refund</Tag></td></tr>
                <tr><td className="py-2 pr-4">Cancelled after final delivery</td><td><Tag color="bg-red-800/40 text-red-300">No Refund</Tag></td></tr>
                <tr><td className="py-2 pr-4">Designer fails to deliver on time</td><td><Tag color="bg-green-800/40 text-green-300">Full Refund</Tag></td></tr>
                <tr><td className="py-2 pr-4">Dispute resolved in customer's favour</td><td><Tag color="bg-blue-800/40 text-blue-300">Partial / Full</Tag></td></tr>
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="3. Non-Refundable Amounts">
          <p>Platform convenience fee (if applicable) is non-refundable in all cases.</p>
          <p>Payment gateway charges (Razorpay processing fee ~2%) are not refunded.</p>
        </Section>

        <Section title="4. Refund Process">
          <p>Approved refunds are credited back to the original payment method within <span className="text-creamypeach font-semibold">5–7 business days</span>.</p>
          <p>To initiate a refund request, contact us at <span className="text-creamypeach">support@somyalaya.com</span> with your booking ID.</p>
        </Section>

        <Section title="5. Disputes">
          <p>If you believe a refund has been wrongly denied, you may raise a formal dispute within 14 days of payment. Somyalaya's decision after review is final.</p>
        </Section>

        <div className="mt-12 pt-8 border-t border-white/10 text-xs text-greycarmine/40 text-center">
          © {new Date().getFullYear()} Somyalaya. All Rights Reserved.
        </div>
      </div>
    </div>
  );
};

export default RefundPolicy;
