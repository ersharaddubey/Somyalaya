import React from 'react';
const QUICK_ACTIONS = [{
  section: 'create',
  emoji: '✨',
  title: 'Publish Section',
  desc: 'Upload premium visuals data feeds'
}, {
  section: 'manage',
  emoji: '📦',
  title: 'Clean Assets Storage',
  desc: 'Modify or flush internal repository layouts'
}, {
  section: 'slider',
  emoji: '🖼️',
  title: 'Slider Manager',
  desc: 'Manage design repository showcases'
}, {
  section: 'blueprint',
  emoji: '🗺️',
  title: 'Blueprint Catalogue',
  desc: 'Manage design pricing & blueprints'
}, {
  section: 'leads',
  emoji: '📩',
  title: 'Client Leads',
  desc: 'View and manage CRM pipeline'
}];
const DashboardBody = ({
  setCurrentSection
}) => <div className="grid grid-cols-2 gap-6">
    {QUICK_ACTIONS.map(({
    section,
    emoji,
    title,
    desc
  }) => <div key={section} onClick={() => setCurrentSection(section)} className="p-8 rounded-[2.5rem] border transition-all cursor-pointer group">
        <span className="text-3xl block mb-2">{emoji}</span>
        <h3 className="font-black text-xl transition-colors">{title}</h3>
        <p className="text-xs font-bold mt-1">{desc}</p>
      </div>)}
  </div>;
export default DashboardBody;
