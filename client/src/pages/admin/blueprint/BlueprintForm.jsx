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
  return <div className="border-2 rounded-2xl w-full p-8 mb-8 animate-fade-in">
        
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-1">
              {isEditing ? 'Edit Entry' : '🆕 New Entry'}
            </p>
            <h2 className="text-xl font-black uppercase tracking-wide">
              {isEditing ? 'Update Blueprint' : 'Add Blueprint'}
            </h2>
          </div>
          <div role="button" tabIndex={0} onClick={onClose} onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') onClose();
        }} className="p-2 bg-surface border border-transparent hover: rounded-xl transition cursor-pointer select-none">
            <X size={18} />
          </div>
        </div>

        <div className="space-y-4">
          
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5">
              Title <span className="">*</span>
            </label>
            <input name="title" value={formData.title} onChange={onChange} placeholder="e.g. Luxury Minimal Closet" className="w-full bg-surface border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus: transition font-medium" />
          </div>

          
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5">
              Category <span className="">*</span>
            </label>
            <select name="category" value={formData.category} onChange={onChange} className="w-full bg-surface border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus: transition font-medium [&>optgroup]: [&>optgroup]: [&>option]: [&>option]:">
              <option value="" className="">-- Select Category --</option>
              {Object.entries(CATEGORIES).map(([group, options]) => <optgroup key={group} label={group}>
                  {options.map(c => <option key={c} value={c}>{c}</option>)}
                </optgroup>)}
            </select>
          </div>

          
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5">Price (₹)</label>
            <input name="price" type="number" value={formData.price} onChange={onChange} placeholder="e.g. 250000" className="w-full bg-surface border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus: transition font-medium" />
          </div>

          
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5">Style</label>
            <select name="style" value={formData.style} onChange={onChange} className="w-full bg-surface border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus: transition font-medium [&>option]:">
              <option value="" className="">-- Select Style --</option>
              {STYLES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5">Image</label>
            <label className="flex items-center gap-3 border-2 border-dashed bg-surface rounded-xl px-4 py-4 cursor-pointer hover: bg-surface transition group">
              <Upload size={18} className="transition" />
              <span className="text-sm transition font-medium">
                {imageFile ? imageFile.name : 'Click to upload image'}
              </span>
              <input type="file" accept="image/*" onChange={onImageChange} className="hidden" />
            </label>
            {(imagePreview || currentImage) && <div className="mt-3 relative inline-block">
                <img loading="lazy" decoding="async" src={imagePreview || currentImage} alt="Preview" className="h-24 w-24 object-cover rounded-xl border shadow-md" />
                {imagePreview && <span className="absolute -top-1 -right-1 text-[8px] px-1.5 py-0.5 rounded-md font-black tracking-wider uppercase">NEW</span>}
              </div>}
          </div>

          
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5">Description</label>
            <textarea name="description" value={formData.description} onChange={onChange} rows={3} placeholder="Short description..." className="w-full bg-surface border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus: transition resize-none font-medium" />
          </div>
        </div>

        
        <div className="flex justify-end gap-3 mt-8">
          <div role="button" tabIndex={0} onClick={onClose} onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') onClose();
        }} className="px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-surface border bg-surface cursor-pointer select-none transition">
            Cancel
          </div>
          
          <div role="button" tabIndex={saving ? -1 : 0} onClick={() => {
          if (!saving) onSubmit();
        }} onKeyDown={e => {
          if (!saving && (e.key === 'Enter' || e.key === ' ')) onSubmit();
        }} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 border cursor-pointer select-none transition-all duration-200 ${saving ? 'opacity-40 cursor-not-allowed bg-surface  ' : 'bg-surface   bg-surface '}`}>
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {isEditing ? 'Update' : 'Save'}
          </div>
      </div>
    </div>;
};
export default BlueprintForm;
