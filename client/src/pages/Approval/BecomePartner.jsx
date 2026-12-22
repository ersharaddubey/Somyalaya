import React from 'react';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-xl font-bold mb-3 text-ink">{title}</h2>
    <div className="text-sm leading-relaxed space-y-2 text-ink-soft">{children}</div>
  </div>
);

const BecomePartner = () => {
  return (
    <div className="min-h-screen px-6 py-16 pt-28 bg-bg text-ink">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-black tracking-tighter mb-2 text-ink">
          Become a Partner<span className="text-brand">.</span>
        </h1>
        <p className="text-xs mb-10 text-muted">Last updated: June 2025</p>

        <Section title="1. Who Can Partner With Us?">
          <p>Somyalaya welcomes partnerships with interior design studios, furniture brands, material suppliers, home décor retailers, and real estate developers who align with our vision of quality living spaces.</p>
          <p>Partners must be registered businesses with valid GST/trade licenses operating within India.</p>
        </Section>

        <Section title="2. Partnership Benefits">
          <div className="bg-surface-soft border border-line rounded-lg p-4 mt-2 space-y-3">
            <div className="flex justify-between items-center border-b border-line pb-3">
              <span>Brand Visibility</span>
              <span className="font-bold text-brand">Featured on Platform</span>
            </div>
            <div className="flex justify-between items-center border-b border-line pb-3">
              <span>Lead Access</span>
              <span className="font-bold text-brand">Qualified Customer Leads</span>
            </div>
            <div className="flex justify-between items-center border-b border-line pb-3">
              <span>Co-Marketing</span>
              <span className="font-bold text-brand">Joint Campaigns & Features</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Revenue Sharing</span>
              <span className="font-bold text-brand">Negotiable Per Agreement</span>
            </div>
          </div>
        </Section>

        <Section title="3. How to Apply">
          <p>Submit your partnership inquiry through the Contact Us form, selecting "Partnership" as your subject. Include your business name, category, website/portfolio, and a brief description of the collaboration you have in mind.</p>
          <p>Our partnerships team will review your application and respond within <span className="font-semibold">5–7 business days</span>.</p>
        </Section>

        <Section title="4. Approval Process">
          <p>All partner applications go through a verification process that includes business registration check, portfolio/product quality review, and alignment with Somyalaya's service standards.</p>
          <p>Approved partners receive a Partner Agreement outlining scope, commission structure, and co-branding guidelines before onboarding.</p>
        </Section>

        <Section title="5. Partner Obligations">
          <p>Partners must maintain consistent product/service quality, respond to customer queries within 48 hours, and comply with all applicable Indian consumer protection laws.</p>
          <p>Any misleading claims or quality violations may result in immediate suspension of the partnership.</p>
        </Section>

        <Section title="6. Commission & Payouts">
          <p>Revenue sharing terms are defined in your individual Partner Agreement. Payouts are processed monthly via NEFT to your registered bank account.</p>
          <p>For queries regarding commissions, contact us at <a href="mailto:partners@somyalaya.com" className="text-brand hover:underline">partners@somyalaya.com</a>.</p>
        </Section>

        <Section title="7. Termination">
          <p>Either party may terminate the partnership with 30 days' written notice. Outstanding dues will be settled within 15 days of termination.</p>
        </Section>

        <div className="mt-12 pt-8 border-t border-line text-xs text-center text-muted">
          © {new Date().getFullYear()} Somyalaya. All Rights Reserved.
        </div>
      </div>
    </div>
  );
};

export default BecomePartner;
