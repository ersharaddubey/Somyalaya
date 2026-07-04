import React from 'react';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-white text-xl font-bold mb-3">{title}</h2>
    <div className="text-greycarmine/80 text-sm leading-relaxed space-y-2">{children}</div>
  </div>
);

const BecomePartner = () => {
  return (
    <div className="min-h-screen bg-obsidianplum px-6 py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-white text-4xl font-black tracking-tighter mb-2">
          Become a Partner<span className="text-creamypeach">.</span>
        </h1>
        <p className="text-greycarmine/60 text-xs mb-10">Last updated: June 2025</p>

        <Section title="1. Who Can Partner With Us?">
          <p>Somyalaya welcomes partnerships with interior design studios, furniture brands, material suppliers, home décor retailers, and real estate developers who align with our vision of quality living spaces.</p>
          <p>Partners must be registered businesses with valid GST/trade licenses operating within India.</p>
        </Section>

        <Section title="2. Partnership Benefits">
          <div className="bg-white/5 rounded-lg p-4 mt-2 space-y-3">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span>Brand Visibility</span>
              <span className="text-creamypeach font-bold">Featured on Platform</span>
            </div>
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span>Lead Access</span>
              <span className="text-creamypeach font-bold">Qualified Customer Leads</span>
            </div>
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span>Co-Marketing</span>
              <span className="text-creamypeach font-bold">Joint Campaigns & Features</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Revenue Sharing</span>
              <span className="text-creamypeach font-bold">Negotiable Per Agreement</span>
            </div>
          </div>
        </Section>

        <Section title="3. How to Apply">
          <p>Submit your partnership inquiry through the Contact Us form, selecting "Partnership" as your subject. Include your business name, category, website/portfolio, and a brief description of the collaboration you have in mind.</p>
          <p>Our partnerships team will review your application and respond within <span className="text-creamypeach font-semibold">5–7 business days</span>.</p>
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
          <p>For queries regarding commissions, contact us at <span className="text-creamypeach">partners@somyalaya.com</span>.</p>
        </Section>

        <Section title="7. Termination">
          <p>Either party may terminate the partnership with 30 days' written notice. Outstanding dues will be settled within 15 days of termination.</p>
        </Section>

        <div className="mt-12 pt-8 border-t border-white/10 text-xs text-greycarmine/40 text-center">
          © {new Date().getFullYear()} Somyalaya. All Rights Reserved.
        </div>
      </div>
    </div>
  );
};

export default BecomePartner;