import React from 'react';

const DashboardForm = () => (
  <div className="mt-8 flex flex-wrap gap-3">
    {[
      { label: 'Backend',  status: 'Live',    color: 'bg-green-50 text-green-600 border-green-100' },
      { label: 'Port',     status: '5001',    color: 'bg-zinc-50 text-zinc-500 border-zinc-200' },
      { label: 'DB',       status: 'MongoDB', color: 'bg-blue-50 text-blue-600 border-blue-100' },
    ].map(({ label, status, color }) => (
      <div key={label} className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-[10px] font-bold uppercase tracking-widest ${color}`}>
        <span className="opacity-60">{label}:</span> {status}
      </div>
    ))}
  </div>
);

export default DashboardForm;