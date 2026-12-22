import React from 'react';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-xl font-bold mb-3 text-ink">{title}</h2>
    <div className="text-sm leading-relaxed space-y-2 text-ink-soft">{children}</div>
  </div>
);

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen px-6 py-16 pt-28 bg-bg text-ink">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-black tracking-tighter mb-2 text-ink">
          Privacy Policy<span className="text-brand">.</span>
        </h1>
        <p className="text-xs mb-10 text-muted">Last updated: June 2025</p>

        <Section title="1. Information We Collect">
          <p>We collect information you provide directly: name, email address, phone number, city, and project details when you register or submit a lead/consultation form.</p>
          <p>We also collect usage data automatically — device type, browser, IP address, pages visited, and interaction timestamps via cookies and analytics tools.</p>
        </Section>

        <Section title="2. How We Use Your Information">
          <p>To match you with suitable interior designers based on your project requirements and location.</p>
          <p>To send appointment confirmations, project updates, invoices, and service-related communications.</p>
          <p>To improve platform features, resolve disputes, and ensure platform security.</p>
          <p>We do not sell your personal information to third parties.</p>
        </Section>

        <Section title="3. Data Sharing">
          <p>Your contact details and project brief are shared with the designer assigned to your project. Designers are bound by confidentiality obligations.</p>
          <p>We may share data with payment processors (Razorpay), cloud storage (Cloudinary, MongoDB Atlas), and analytics providers strictly for service delivery.</p>
        </Section>

        <Section title="4. Cookies">
          <p>We use cookies to maintain session authentication and remember your preferences. You may disable cookies in browser settings, but some features may not function correctly.</p>
        </Section>

        <Section title="5. Data Retention">
          <p>Account data is retained for the duration of your account. Deleted accounts are purged within 30 days, except where legally required to retain billing records.</p>
        </Section>

        <Section title="6. Your Rights">
          <p>You may request access to, correction of, or deletion of your personal data by contacting us at <a href="mailto:privacy@somyalaya.com" className="text-brand hover:underline">privacy@somyalaya.com</a>.</p>
        </Section>

        <Section title="7. Security">
          <p>We use industry-standard encryption (HTTPS, bcrypt password hashing, JWT tokens). However, no online platform can guarantee absolute security.</p>
        </Section>

        <Section title="8. Changes to This Policy">
          <p>We may update this policy periodically. Continued use of Somyalaya after changes constitutes acceptance of the revised policy.</p>
        </Section>

        <div className="mt-12 pt-8 border-t border-line text-xs text-center text-muted">
          © {new Date().getFullYear()} Somyalaya. All Rights Reserved.
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
