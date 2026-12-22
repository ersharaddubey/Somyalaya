import React from 'react';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-xl font-bold mb-3 text-ink">{title}</h2>
    <div className="text-sm leading-relaxed space-y-2 text-ink-soft">{children}</div>
  </div>
);

const WorkAsFreelancer = () => {
  return (
    <div className="min-h-screen px-6 py-16 pt-28 bg-bg text-ink">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-black tracking-tighter mb-2 text-ink">
          Work as a Freelancer<span className="text-brand">.</span>
        </h1>
        <p className="text-xs mb-10 text-muted">Last updated: June 2025</p>

        <Section title="1. Who Can Apply?">
          <p>Independent interior designers, 3D visualization artists, space planners, and décor consultants with a minimum of 1 year of professional experience are welcome to apply as freelancers on Somyalaya.</p>
          <p>Applicants must have a portfolio demonstrating completed residential or commercial projects.</p>
        </Section>

        <Section title="2. How It Works">
          <div className="bg-surface-soft border border-line rounded-lg p-4 mt-2 space-y-3">
            <div className="flex justify-between items-center border-b border-line pb-3">
              <span>Step 1</span>
              <span className="font-bold text-brand">Register & Submit Portfolio</span>
            </div>
            <div className="flex justify-between items-center border-b border-line pb-3">
              <span>Step 2</span>
              <span className="font-bold text-brand">Profile Review (3–5 days)</span>
            </div>
            <div className="flex justify-between items-center border-b border-line pb-3">
              <span>Step 3</span>
              <span className="font-bold text-brand">Approval & Onboarding</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Step 4</span>
              <span className="font-bold text-brand">Receive & Manage Projects</span>
            </div>
          </div>
        </Section>

        <Section title="3. Earnings & Commission">
          <p>Somyalaya operates on a commission-based model. The platform deducts a service fee from each project value — the exact percentage is disclosed during onboarding and in your Designer Agreement.</p>
          <p>You set your own project rates. Somyalaya does not cap your earning potential.</p>
        </Section>

        <Section title="4. Project Assignment">
          <p>Projects are assigned by Somyalaya admins based on your location, expertise, availability, and portfolio match. You will be notified via email and your dashboard when a project is assigned.</p>
          <p>You must accept or decline a project within <span className="font-semibold">24 hours</span> of notification. Repeated declines without valid reason may affect your visibility on the platform.</p>
        </Section>

        <Section title="5. Deliverables & Timelines">
          <p>Each project includes agreed milestones and delivery timelines. You are responsible for completing deliverables as committed. Delays must be communicated to the client and admin team in advance.</p>
          <p>All design files, mood boards, and documentation must be submitted through the Somyalaya platform.</p>
        </Section>

        <Section title="6. Code of Conduct">
          <p>Freelancers must maintain professional communication with clients at all times. Soliciting clients for off-platform work is strictly prohibited and will result in immediate account termination.</p>
          <p>Any disputes with clients must be escalated through Somyalaya's official resolution process.</p>
        </Section>

        <Section title="7. Account Suspension">
          <p>Somyalaya reserves the right to suspend or permanently ban freelancer accounts for policy violations, poor client ratings (below 3.0 average), or fraudulent activity.</p>
        </Section>

        <Section title="8. Contact">
          <p>For onboarding queries or support, reach out to <a href="mailto:designers@somyalaya.com" className="text-brand hover:underline">designers@somyalaya.com</a>.</p>
        </Section>

        <div className="mt-12 pt-8 border-t border-line text-xs text-center text-muted">
          © {new Date().getFullYear()} Somyalaya. All Rights Reserved.
        </div>
      </div>
    </div>
  );
};

export default WorkAsFreelancer;
