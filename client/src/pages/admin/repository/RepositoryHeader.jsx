import React from 'react';
const RepositoryHeader = ({
  isPaletteStaging,
  onAddNew
}) => <div className="flex justify-between items-center">
    <div>
      <span className="text-creamypeach font-bold text-[10px] uppercase tracking-[0.3em]">Asset Hub Configuration</span>
      <h1 className="text-3xl font-bold text-greycarmine tracking-tight mt-1">
        {isPaletteStaging ? 'Palette Staging Materials' : 'Design Repositories'}
      </h1>
      <p className="text-greycarmine text-sm mt-1">
        {isPaletteStaging ? 'Curated collection of premium materials, marbles, metals & finishes' : 'Manage all architectural design assets'}
      </p>
    </div>
    <button onClick={onAddNew} className="bg-onionwhite hover:bg-creamypeach text-white font-bold uppercase tracking-widest text-xs px-6 py-3.5 rounded-2xl transition-all flex items-center gap-2 shadow-lg active:scale-95">
      + Add New {isPaletteStaging ? 'Material' : 'Asset'}
    </button>
  </div>;
export default RepositoryHeader;
