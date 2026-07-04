import React from 'react';
const LeadsForm = ({
  onRefreshAll
}) => <div className="flex items-center gap-3 mb-4">
    <button onClick={onRefreshAll} className="bg-onionwhite hover:bg-onionwhite text-greycarmine font-bold text-[10px] uppercase tracking-widest px-4 py-2.5 rounded-xl transition-all">
      🔄 Refresh Leads
    </button>
  </div>;
export default LeadsForm;
