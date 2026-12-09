import React from 'react';
const SliderHeader = ({
  totalItems,
  showForm,
  onToggleForm
}) => <div className="flex justify-between items-center border-b pb-4">
    <div>
      <h1 className="text-3xl font-black uppercase tracking-tight">
        Design Repository Slider Management
      </h1>
      <p className="text-xs mt-1">
        Manage your design repository showcases — {totalItems} items
      </p>
    </div>
    <button onClick={onToggleForm} className={`font-bold text-xs uppercase tracking-widest px-5 py-3 rounded-xl transition-all ${showForm ? 'bg-brand text-surface border border-brand' : 'bg-surface text-ink border border-line hover:bg-brand-soft hover:text-brand'}`}>
      {showForm ? '✕ Cancel' : '+ Add New Item'}
    </button>
  </div>;
export default SliderHeader;
