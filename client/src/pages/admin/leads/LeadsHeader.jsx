import React from 'react';
const LeadsHeader = ({
  activeTab,
  setActiveTab,
  tabs
}) => <div className="rounded-[2.5rem] p-10 shadow-sm border border-line bg-surface text-ink mb-6">
    <span className="font-bold text-[10px] uppercase tracking-[0.3em]">CRM Capture Pipeline</span>
    <h1 className="text-3xl font-bold tracking-tight mt-1">Client Leads</h1>
    <div className="flex gap-3 mt-6 flex-wrap">
      {tabs.map(tab => <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-brand text-surface shadow-sm' : 'bg-surface text-ink border border-line hover:bg-brand-soft hover:text-brand'}`}>
          {tab.label}
          <span className="ml-2 text-[9px] px-1.5 py-0.5 rounded-full">{tab.count}</span>
        </button>)}
    </div>
  </div>;
export default LeadsHeader;
