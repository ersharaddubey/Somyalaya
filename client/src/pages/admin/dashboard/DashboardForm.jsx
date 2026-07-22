import React from 'react';
const DashboardForm = () => <div className="mt-8 flex flex-wrap gap-3">
    {[{
    label: 'Backend',
    status: 'Live',
    color: '  '
  }, {
    label: 'Port',
    status: '5001',
    color: '  '
  }, {
    label: 'DB',
    status: 'MongoDB',
    color: '  '
  }].map(({
    label,
    status,
    color
  }) => <div key={label} className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-[10px] font-bold uppercase tracking-widest ${color}`}>
        <span className="opacity-60">{label}:</span> {status}
      </div>)}
  </div>;
export default DashboardForm;
