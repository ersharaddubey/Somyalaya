import React from 'react';
const DESIGN_CATEGORIES = ['Living', 'Organisation', 'Materiality', 'Details'];
const CATEGORY_META = {
  Living: {
    emoji: '🛋️'
  },
  Organisation: {
    emoji: '🍳'
  },
  Materiality: {
    emoji: '🪵'
  },
  Details: {
    emoji: '💡'
  }
};
const SliderForm = ({
  showForm,
  formCategory,
  setFormCategory,
  formTitle,
  setFormTitle,
  formType,
  setFormType,
  formDesc,
  setFormDesc,
  formPreview,
  onFileChange,
  isSubmitting,
  onSubmit,
  onReset
}) => {
  if (!showForm) return null;
  return <div className="bg-babyblossom border-2 border-creamypeach rounded-3xl p-8 shadow-md">
      <h2 className="font-black text-lg text-greycarmine uppercase tracking-wider mb-6">🆕 New Slider Item</h2>
      <form onSubmit={onSubmit} className="space-y-5">

        
        <div>
          <label className="block text-[10px] font-bold text-greycarmine uppercase tracking-widest mb-2">
            Select Category *
          </label>
          <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-babyblossom border border-onionwhite">
            {DESIGN_CATEGORIES.map(cat => <button type="button" key={cat} onClick={() => setFormCategory(cat)} className={`px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${formCategory === cat ? 'bg-onionwhite text-creamypeach border border-obsidianplum' : 'bg-babyblossom text-greycarmine border border-onionwhite hover:bg-onionwhite'}`}>
                {CATEGORY_META[cat]?.emoji || '🏷️'} {cat}
              </button>)}
          </div>
        </div>

        
        <div>
          <label className="block text-[10px] font-bold text-greycarmine uppercase tracking-widest mb-2">Title *</label>
          <input type="text" value={formTitle} onChange={e => setFormTitle(e.target.value)} placeholder="e.g. Modern Minimalist Living Room" className="w-full bg-babyblossom border border-onionwhite rounded-xl px-4 py-3 text-sm font-medium text-obsidianplum focus:outline-none focus:border-creamypeach-dark" required />
        </div>

        
        <div>
          <label className="block text-[10px] font-bold text-greycarmine uppercase tracking-widest mb-2">Type / Design Finish</label>
          <input type="text" value={formType} onChange={e => setFormType(e.target.value)} placeholder="e.g. Premium Veneer & Matte Finish" className="w-full bg-babyblossom border border-onionwhite rounded-xl px-4 py-3 text-sm font-medium text-obsidianplum focus:outline-none focus:border-creamypeach-dark" />
        </div>

        
        <div>
          <label className="block text-[10px] font-bold text-greycarmine uppercase tracking-widest mb-2">Description (Optional)</label>
          <textarea value={formDesc} onChange={e => setFormDesc(e.target.value)} placeholder="Short design philosophy..." rows={3} className="w-full bg-babyblossom border border-onionwhite rounded-xl px-4 py-3 text-sm font-medium text-obsidianplum focus:outline-none focus:border-creamypeach-dark resize-none" />
        </div>

        
        <div>
          <label className="block text-[10px] font-bold text-greycarmine uppercase tracking-widest mb-2">Image Upload</label>
          <div className="flex items-start gap-4">
            <label className="cursor-pointer bg-onionwhite hover:bg-onionwhite border border-onionwhite rounded-xl px-5 py-3 text-[11px] font-bold uppercase tracking-widest text-greycarmine transition-all">
              📁 Choose File
              <input type="file" accept="image/*" onChange={onFileChange} className="hidden" />
            </label>
            {formPreview && <div className="h-20 w-28 rounded-xl overflow-hidden border border-onionwhite shadow-sm">
                <img src={formPreview} alt="preview" className="h-full w-full object-cover" />
              </div>}
          </div>
        </div>

        
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={isSubmitting} className="bg-creamypeach hover:bg-creamypeach disabled:bg-creamypeach text-white font-black text-xs uppercase tracking-widest px-8 py-3.5 rounded-xl transition-all">
            {isSubmitting ? 'Saving...' : '🚀 Add to Design Repository'}
          </button>
          <button type="button" onClick={onReset} className="bg-onionwhite hover:bg-onionwhite text-greycarmine font-bold text-xs uppercase tracking-widest px-6 py-3.5 rounded-xl transition-all">
            Reset
          </button>
        </div>
      </form>
    </div>;
};
export default SliderForm;
