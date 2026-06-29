import React from 'react';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-white text-xl font-bold mb-3">{title}</h2>
    <div className="text-greycarmine/80 text-sm leading-relaxed space-y-2">{children}</div>
  </div>
);

const TermsAndConditions = () => {
  return (
    <div className="min-h-screen bg-obsidianplum px-6 py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-white text-4xl font-black tracking-tighter mb-2">
          Terms & Conditions<span className="text-creamypeach">.</span>
        </h1>
        <p className="text-greycarmine/60 text-xs mb-10">Last updated: June 2025</p>

        <Section title="1. Acceptance of Terms">
          <p>By accessing or using Somyalaya ("Platform"), you agree to be bound by these Terms. If you do not agree, do not use the Platform.</p>
        </Section>

        <Section title="2. Platform Role">
          <p>Somyalaya is a marketplace that connects customers with independent interior designers. We do not directly provide interior design services. All design work is performed by registered freelance designers.</p>
          <p>Somyalaya is not liable for the quality, timelines, or outcomes of work delivered by designers beyond what is stated in our dispute resolution policy.</p>
        </Section>

        <Section title="3. User Accounts">
          <p>You must be 18 years or older to create an account. You are responsible for maintaining the confidentiality of your login credentials.</p>
          <p>You agree not to share accounts, impersonate others, or use the platform for any unlawful purpose.</p>
        </Section>

        <Section title="4. Customer Obligations">
          <p>Customers must provide accurate project details, respond to designer communications in a timely manner, and make payments per agreed milestones.</p>
          <p>Attempting to bypass the platform and transact directly with a designer met through Somyalaya is a violation of these Terms and may result in account suspension.</p>
        </Section>

        <Section title="5. Designer Obligations">
          <p>Designers must maintain accurate profiles, deliver work as described, and comply with Somyalaya's commission and payout policies.</p>
        </Section>

        <Section title="6. Payments">
          <p>All payments must be made through Somyalaya's payment gateway. Offline payments are not covered by our dispute or refund policies.</p>
        </Section>

        <Section title="7. Intellectual Property">
          <p>Design concepts, mood boards, and deliverables created by the designer for a project become the customer's property upon full payment.</p>
          <p>Somyalaya retains the right to showcase completed project photos (with consent) for marketing purposes.</p>
        </Section>

        <Section title="8. Termination">
          <p>Somyalaya reserves the right to suspend or terminate accounts that violate these Terms, engage in fraudulent activity, or harm other users.</p>
        </Section>

        <Section title="9. Limitation of Liability">
          <p>Somyalaya's total liability to any user shall not exceed the amount paid to us in the 3 months preceding the claim. We are not liable for indirect, incidental, or consequential damages.</p>
        </Section>

        <Section title="10. Governing Law">
          <p>These Terms are governed by the laws of India. Disputes will be subject to the exclusive jurisdiction of courts in Mumbai, Maharashtra.</p>
        </Section>

        <div className="mt-12 pt-8 border-t border-white/10 text-xs text-greycarmine/40 text-center">
          © {new Date().getFullYear()} Somyalaya. All Rights Reserved.
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;
