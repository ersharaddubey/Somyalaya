import React from 'react';
const SECTIONS = [{
  section: 'projects',
  icon: '📁',
  label: 'Projects',
  desc: 'View and manage all client projects',
  cardCls: 'bg-glass-projects border-border-glass-subtle',
  iconCls: 'bg-border-glass-subtle'
}, {
  section: 'slider',
  icon: '🖼️',
  label: 'Slider Manager',
  desc: 'Update homepage hero slides',
  cardCls: 'bg-glass-slider border-border-glass-subtle',
  iconCls: 'bg-border-glass-subtle'
}, {
  section: 'palette',
  icon: '🎨',
  label: 'Home Staging',
  desc: 'Manage palette & staging layouts',
  cardCls: 'bg-glass-staging border-border-glass-subtle',
  iconCls: 'bg-border-glass-light'
}, {
  section: 'leads',
  icon: '📩',
  label: 'Client Leads',
  desc: 'View and manage CRM pipeline',
  cardCls: 'bg-glass-leads border-border-glass-subtle',
  iconCls: 'bg-border-glass-subtle'
}, {
  section: 'blueprint',
  icon: '🗺️',
  label: 'Blueprint',
  desc: 'Manage design pricing & blueprints',
  cardCls: 'bg-glass-projects border-border-glass-subtle',
  iconCls: 'bg-border-glass-subtle'
}, {
  section: 'network',
  icon: '🔗',
  label: 'Network Feed',
  desc: 'Manage designer network posts',
  cardCls: 'bg-glass-leads border-border-glass-subtle',
  iconCls: 'bg-border-glass-subtle'
}, {
  section: 'invoices',
  icon: '🧾',
  label: 'Financial Invoices',
  desc: 'Track payments and invoices',
  cardCls: 'bg-glass-slider border-border-glass-subtle',
  iconCls: 'bg-border-glass-subtle'
}, {
  section: 'appointments',
  icon: '📅',
  label: 'Appointments',
  desc: 'View and schedule client meetings',
  cardCls: 'bg-glass-staging border-border-glass-subtle',
  iconCls: 'bg-border-glass-light'
}, {
  section: 'quotation-approvals',
  icon: '💼',
  label: 'Quotation Approvals',
  desc: 'Review and approve client quotes',
  cardCls: 'bg-glass-projects border-border-glass-subtle',
  iconCls: 'bg-border-glass-subtle'
}, {
  section: 'discover',
  icon: '🧠',
  label: 'Discover Q&A',
  desc: 'Manage discovery questions & answers',
  cardCls: 'bg-glass-leads border-border-glass-subtle',
  iconCls: 'bg-border-glass-subtle'
}];
const DashboardHome = ({
  setCurrentSection
}) => {
  return <div className="max-w-6xl mx-auto">

      
      <div className="mb-10">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50 mb-2">
          Operational Overview
        </p>
        <h1 className="text-5xl font-black text-white italic mb-3">Welcome, Boss</h1>
        <p className="text-white/60 text-sm font-medium max-w-xl">
          Somyalaya Studio control grid is active. Select a module below to manage it in real time.
        </p>
      </div>

      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[{
        label: 'Total Modules',
        value: SECTIONS.length
      }, {
        label: 'Active Sections',
        value: SECTIONS.length
      }, {
        label: 'System Status',
        value: 'Live'
      }, {
        label: 'Admin Role',
        value: 'Owner'
      }].map(stat => <div key={stat.label} className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl px-5 py-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-white/50 mb-1">
              {stat.label}
            </p>
            <p className="text-2xl font-black text-white">{stat.value}</p>
          </div>)}
      </div>

      
      <div className="mb-4">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50 mb-5">
          All Modules
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SECTIONS.map(item => <div key={item.section} role="button" tabIndex={0} onClick={() => setCurrentSection(item.section)} onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            setCurrentSection(item.section);
          }
        }} className={`cursor-pointer select-none text-left p-5 rounded-2xl border transition-all hover:shadow-glass-depth hover:-translate-y-0.5 active:scale-[0.98] ${item.cardCls}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-4 ${item.iconCls}`}>
                {item.icon}
              </div>
              <h3 className="font-black text-sm text-white uppercase tracking-wide mb-1">
                {item.label}
              </h3>
              <p className="text-white/60 text-xs font-medium leading-relaxed">
                {item.desc}
              </p>
              <div className="mt-4 text-[10px] font-black uppercase tracking-widest text-white/40">
                Open →
              </div>
            </div>)}
        </div>
      </div>

    </div>;
};
export default DashboardHome;
