import React from 'react';
const ConceptForm = ({
  formData,
  setFormData,
  isEditing,
  onSubmit,
  children
}) => <form onSubmit={onSubmit} className="space-y-6">
    
    {children}

    
    <div className="space-y-2">
      <label className="text-[10px] font-bold uppercase tracking-widest px-1">
        Subject Title / Namespace
      </label>
      <input required className="w-full p-4 rounded-xl font-bold outline-none border transition-all text-base" placeholder="e.g., Minimalist Scandinavian Lounge Concept..." value={formData.title} onChange={e => setFormData({
      ...formData,
      title: e.target.value
    })} />
    </div>

    
    <div className="space-y-2">
      <label className="text-[10px] font-bold uppercase tracking-widest px-1">
        Concept Design Philosophy Narrative
      </label>
      <textarea required rows="6" className="w-full p-5 rounded-xl font-medium outline-none border transition-all text-sm leading-relaxed" placeholder="Write detailing materials tone, ambient configuration metrics, lighting sync layers..." value={formData.description} onChange={e => setFormData({
      ...formData,
      description: e.target.value
    })} />
    </div>

    
    <button type="submit" className="w-full py-4 rounded-xl font-bold text-sm tracking-widest uppercase transition-all duration-300 bg-surface active:scale-[0.99] shadow-sm">
      {isEditing ? 'Confirm & Deploy Upgrades' : 'Authorize & Publish Design Layout'}
    </button>
  </form>;
export default ConceptForm;
