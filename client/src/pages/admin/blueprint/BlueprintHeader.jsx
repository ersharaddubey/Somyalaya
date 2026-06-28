import React from 'react';
import { Plus } from 'lucide-react';
const BlueprintHeader = ({
  total,
  onAddNew
}) => <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
    <div>
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50 mb-1">
        Blueprint Manager
      </p>
      <h1 className="text-3xl font-black uppercase tracking-wide text-white">
        Design Catalogue
      </h1>
      <p className="text-xs font-semibold text-white/40 mt-1 uppercase tracking-wider">
        {total} blueprints listed
      </p>
    </div>

    
    <div role="button" tabIndex={0} onClick={onAddNew} onKeyDown={e => {
    if (e.key === 'Enter' || e.key === ' ') onAddNew();
  }} className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs font-black uppercase tracking-widest bg-white text-[#152530] border border-white hover:bg-white/90 shadow-glass-depth transition-all duration-200 cursor-pointer select-none">
      <Plus size={15} className="stroke-[3]" /> Add New Design
    </div>
  </div>;
export default BlueprintHeader;
