import React from 'react';
import { Plus, Settings } from 'lucide-react';
const PaletteHeader = ({
  activeSubCategory,
  leftContent,
  totalItems,
  onAddNew,
  onEditLeftContent
}) => <div className="flex items-start justify-between mb-6 gap-4">
    <div className="flex-1 min-w-0">
      <p className="text-[9px] font-bold tracking-[0.2em] text-creamypeach uppercase mb-1">
        {leftContent?.atelier || 'STUDIO ATELIER'}
      </p>
      <h2 className="text-2xl font-black text-greycarmine uppercase tracking-tight leading-tight">
        {leftContent?.title1 || 'BESPOKE'}{' '}
        <span className="text-creamypeach">{leftContent?.title2 || 'OBJECTS.'}</span>
      </h2>
      <p className="text-xs text-greycarmine mt-1">
        {activeSubCategory} · {totalItems} finishes
      </p>
    </div>
    <div className="flex gap-2 shrink-0">
      <button onClick={onEditLeftContent} className="flex items-center gap-1.5 bg-onionwhite hover:bg-onionwhite text-greycarmine font-bold text-xs uppercase tracking-widest px-4 py-2.5 rounded-xl transition-all">
        <Settings size={13} /> Edit Block
      </button>
      <button onClick={onAddNew} className="flex items-center gap-2 bg-onionwhite hover:bg-creamypeach text-white font-bold text-xs uppercase tracking-widest px-4 py-2.5 rounded-xl transition-all">
        <Plus size={14} /> Add Material
      </button>
    </div>
  </div>;
export default PaletteHeader;
