import React from 'react';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-xl font-bold mb-3 text-ink">{title}</h2>
    <div className="text-sm leading-relaxed space-y-2 text-ink-soft">{children}</div>
  </div>
);

const CollaborateWithUs = () => {
  return (
    <div className="min-h-screen px-6 py-16 pt-28 bg-bg text-ink">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-black tracking-tighter mb-2 text-ink">
          Collaborate With Us<span className="text-brand">.</span>
        </h1>
        <p className="text-xs mb-10 text-muted">Last updated: June 2025</p>

        <Section title="1. What is Collaboration?">
          <p>Collaboration at Somyalaya means working alongside our team and designer network on shared projects, creative initiatives, content creation, or technology development that benefits the interior design ecosystem.</p>
          <p>We welcome creative professionals, technologists, content creators, educators, and institutions with a passion for design.</p>
        </Section>

        <Section title="2. Types of Collaboration">
          <div className="bg-surface-soft border border-line rounded-lg p-4 mt-2 space-y-3">
            <div className="flex justify-between items-center border-b border-line pb-3">
              <span>Design Studios</span>
              <span className="font-bold text-brand">Project Co-execution</span>
            </div>
            <div className="flex justify-between items-center border-b border-line pb-3">
              <span>Content Creators</span>
              <span className="font-bold text-brand">Blogs, Reels & Features</span>
            </div>
            <div className="flex justify-between items-center border-b border-line pb-3">
              <span>Tech Partners</span>
              <span className="font-bold text-brand">Integrations & Tools</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Institutions</span>
              <span className="font-bold text-brand">Internships & Research</span>
            </div>
          </div>
        </Section>

        <Section title="3. How to Reach Us">
          <p>Send a collaboration proposal to <a href="mailto:hello@somyalaya.com" className="text-brand hover:underline">hello@somyalaya.com</a> with the subject line "Collaboration Proposal." Include your name/organization, collaboration type, expected outcomes, and timeline.</p>
          <p>We aim to respond to all collaboration inquiries within <span className="font-semibold">7 business days</span>.</p>
        </Section>

        <Section title="4. Agreement & IP">
          <p>All collaborations are governed by a formal Collaboration Agreement signed before work begins. This document defines scope, deliverables, timelines, and intellectual property rights.</p>
          <p>Content and assets created jointly remain co-owned unless explicitly assigned otherwise in the agreement. Neither party may use shared IP commercially without mutual written consent.</p>
        </Section>

        <Section title="5. Compensation">
          <p>Collaboration terms vary by type — some engagements are paid, others are in-kind (platform credits, co-branding, portfolio features). Compensation details are outlined in the individual agreement.</p>
          <p>Somyalaya does not offer unpaid internships to students below graduation level without institutional MOU.</p>
        </Section>

        <Section title="6. Confidentiality">
          <p>All collaborators are required to maintain confidentiality of non-public platform information, client data, and internal processes. An NDA may be required for deeper technical or strategic collaborations.</p>
        </Section>

        <Section title="7. Termination of Collaboration">
          <p>Either party may exit a collaboration with 14 days' written notice, provided no active deliverables are mid-flight. Any outstanding payments or credits will be settled within 10 business days of exit.</p>
        </Section>

        <div className="mt-12 pt-8 border-t border-line text-xs text-center text-muted">
          © {new Date().getFullYear()} Somyalaya. All Rights Reserved.
        </div>
      </div>
    </div>
  );
};

export default CollaborateWithUs;
