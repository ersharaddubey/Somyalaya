import React from 'react';
const LeadsHeader = ({
  activeTab,
  setActiveTab,
  tabs
}) => <div className="bg-babyblossom rounded-[2.5rem] p-10 shadow-sm border border-onionwhite/60 mb-6">
    <span className="text-creamypeach font-bold text-[10px] uppercase tracking-[0.3em]">CRM Capture Pipeline</span>
    <h1 className="text-3xl font-bold text-greycarmine tracking-tight mt-1">Client Leads</h1>
    <div className="flex gap-3 mt-6 flex-wrap">
      {tabs.map(tab => <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-creamypeach text-white' : 'bg-onionwhite text-greycarmine hover:bg-onionwhite'}`}>
          {tab.label}
          <span className="ml-2 text-[9px] bg-black/10 px-1.5 py-0.5 rounded-full">{tab.count}</span>
        </button>)}
    </div>
  </div>;
export default LeadsHeader;
