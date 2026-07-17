import React from 'react';
import { X, Save, Loader2, Upload } from 'lucide-react';
const CATEGORIES = {
  Living: ['Kitchen', 'Bedroom', 'Living Room', 'Bathroom', 'Dining', 'Kids Bedroom'],
  Organisation: ['Wardrobe', 'Crockery Units', 'Home Bar', 'Kitchen Sinks', 'Space Saving', 'Office', 'Foyer'],
  Materiality: ['Wall Decor', 'Wall Paint', 'Wallpaper', 'Flooring', 'Tiles', 'False Ceiling', 'TV Unit'],
  Details: ['Pooja Room', 'Study Room', 'Window', 'Door', 'Staircase', 'Balcony', 'Signature Projects']
};
const STYLES = ['Modern Luxury', 'Contemporary', 'Minimalist', 'Traditional', 'Scandinavian', 'Industrial', 'Bohemian', 'Art Deco', 'Rustic', 'Classic'];
const BlueprintForm = ({
  showModal,
  isEditing,
  formData,
  imageFile,
  imagePreview,
  currentImage,
  saving,
  onChange,
  onImageChange,
  onSubmit,
  onClose
}) => {
  if (!showModal) return null;
<<<<<<< HEAD
  return <div className="bg-[#1c2e3b] border-2 border-border-glass-light rounded-2xl w-full shadow-glass-depth p-8 mb-8 animate-fade-in">
=======
  return <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="bg-[#1c2e3b] border border-border-glass-light rounded-2xl w-full max-w-lg shadow-glass-depth p-8 max-h-[90vh] overflow-y-auto custom-scrollbar animate-scale-up" onClick={e => e.stopPropagation()}>
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
        
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50 mb-1">
<<<<<<< HEAD
              {isEditing ? 'Edit Entry' : '🆕 New Entry'}
=======
              {isEditing ? 'Edit Entry' : 'New Entry'}
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
            </p>
            <h2 className="text-xl font-black uppercase tracking-wide text-white">
              {isEditing ? 'Update Blueprint' : 'Add Blueprint'}
            </h2>
          </div>
          <div role="button" tabIndex={0} onClick={onClose} onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') onClose();
        }} className="p-2 text-white/50 hover:text-white hover:bg-white/5 border border-transparent hover:border-border-glass-subtle rounded-xl transition cursor-pointer select-none">
            <X size={18} />
          </div>
        </div>

        <div className="space-y-4">
          
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-white/50 mb-1.5">
              Title <span className="text-red-400">*</span>
            </label>
            <input name="title" value={formData.title} onChange={onChange} placeholder="e.g. Luxury Minimal Closet" className="w-full bg-white/5 border border-border-glass-subtle rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-border-glass-light transition font-medium" />
          </div>

          
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-white/50 mb-1.5">
              Category <span className="text-red-400">*</span>
            </label>
            <select name="category" value={formData.category} onChange={onChange} className="w-full bg-white/5 border border-border-glass-subtle rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-border-glass-light transition font-medium [&>optgroup]:bg-[#1c2e3b] [&>optgroup]:text-white [&>option]:bg-[#1c2e3b] [&>option]:text-white">
              <option value="" className="text-white/40">-- Select Category --</option>
              {Object.entries(CATEGORIES).map(([group, options]) => <optgroup key={group} label={group}>
                  {options.map(c => <option key={c} value={c}>{c}</option>)}
                </optgroup>)}
            </select>
          </div>

          
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-white/50 mb-1.5">Price (₹)</label>
            <input name="price" type="number" value={formData.price} onChange={onChange} placeholder="e.g. 250000" className="w-full bg-white/5 border border-border-glass-subtle rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-border-glass-light transition font-medium" />
          </div>

          
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-white/50 mb-1.5">Style</label>
            <select name="style" value={formData.style} onChange={onChange} className="w-full bg-white/5 border border-border-glass-subtle rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-border-glass-light transition font-medium [&>option]:bg-[#1c2e3b]">
              <option value="" className="text-white/40">-- Select Style --</option>
              {STYLES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-white/50 mb-1.5">Image</label>
            <label className="flex items-center gap-3 border-2 border-dashed border-border-glass-subtle bg-white/5 rounded-xl px-4 py-4 cursor-pointer hover:border-border-glass-light hover:bg-white/10 transition group">
              <Upload size={18} className="text-white/40 group-hover:text-white/80 transition" />
              <span className="text-sm text-white/50 group-hover:text-white/80 transition font-medium">
                {imageFile ? imageFile.name : 'Click to upload image'}
              </span>
              <input type="file" accept="image/*" onChange={onImageChange} className="hidden" />
            </label>
            {(imagePreview || currentImage) && <div className="mt-3 relative inline-block">
                <img src={imagePreview || currentImage} alt="Preview" className="h-24 w-24 object-cover rounded-xl border border-border-glass-subtle shadow-md" />
                {imagePreview && <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[8px] px-1.5 py-0.5 rounded-md font-black tracking-wider uppercase">NEW</span>}
              </div>}
          </div>

          
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-white/50 mb-1.5">Description</label>
            <textarea name="description" value={formData.description} onChange={onChange} rows={3} placeholder="Short description..." className="w-full bg-white/5 border border-border-glass-subtle rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-border-glass-light transition resize-none font-medium" />
          </div>
        </div>

        
        <div className="flex justify-end gap-3 mt-8">
          <div role="button" tabIndex={0} onClick={onClose} onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') onClose();
        }} className="px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-white/5 text-white/70 border border-border-glass-subtle hover:bg-white/10 hover:text-white cursor-pointer select-none transition">
            Cancel
          </div>
          
          <div role="button" tabIndex={saving ? -1 : 0} onClick={() => {
          if (!saving) onSubmit();
        }} onKeyDown={e => {
          if (!saving && (e.key === 'Enter' || e.key === ' ')) onSubmit();
        }} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 border cursor-pointer select-none transition-all duration-200 ${saving ? 'opacity-40 cursor-not-allowed bg-white/5 border-border-glass-subtle text-white/40' : 'bg-white text-[#152530] border-white hover:bg-white/90 shadow-glass-depth'}`}>
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {isEditing ? 'Update' : 'Save'}
          </div>
<<<<<<< HEAD
=======
        </div>
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
      </div>
    </div>;
};
export default BlueprintForm;
