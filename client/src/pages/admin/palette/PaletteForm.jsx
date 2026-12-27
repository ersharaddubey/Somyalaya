import React from 'react';
import { X, Loader2, Image as ImageIcon } from 'lucide-react';
const SUB_CATEGORIES = ['MODULAR KITCHEN', 'MASTER BEDROOM', 'LIVING ROOM', 'BATHROOM', 'DINING ROOM', 'GUEST BEDROOM', 'KIDS BEDROOM', 'WARDROBE', 'CROCKERY UNITS', 'HOME BAR', 'KITCHEN SINKS', 'SPACE SAVING', 'HOME OFFICE', 'FOYER', 'WALL DECOR', 'WALL PAINT', 'WALLPAPER', 'FLOORING', 'TILES', 'FALSE CEILING', 'TV UNIT', 'POOJA ROOM', 'STUDY ROOM', 'WINDOW', 'DOOR', 'STAIRCASE', 'BALCONY'];
export const PaletteLeftContentForm = ({
  showLeftForm,
  leftForm,
  setLeftForm,
  isLeftSubmitting,
  onSubmit,
  onClose
}) => {
  if (!showLeftForm) return null;
  return <div className="fixed inset-0 bg-ink/60  z-50 flex items-center justify-center p-4">
      <div className="rounded-2xl w-full max-w-md shadow-xl border overflow-hidden">
        <div className="px-6 py-4 border-b flex justify-between items-center">
          <h2 className="text-base font-bold">Modify Hero Context Block</h2>
          <button onClick={onClose} className=""><X size={18} /></button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">Atelier Header Tag</label>
            <input type="text" value={leftForm.atelier} onChange={e => setLeftForm({
            ...leftForm,
            atelier: e.target.value
          })} className="w-full border rounded-xl px-3.5 py-2 text-sm" placeholder="e.g. STUDIO ATELIER" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">Title Line 1</label>
              <input type="text" value={leftForm.title1} onChange={e => setLeftForm({
              ...leftForm,
              title1: e.target.value
            })} className="w-full border rounded-xl px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">Title Line 2</label>
              <input type="text" value={leftForm.title2} onChange={e => setLeftForm({
              ...leftForm,
              title2: e.target.value
            })} className="w-full border rounded-xl px-3.5 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">Description Paragraph</label>
            <textarea value={leftForm.desc} onChange={e => setLeftForm({
            ...leftForm,
            desc: e.target.value
          })} rows={4} className="w-full border rounded-xl px-3.5 py-2 text-sm resize-none" placeholder="Enter text context summary..." />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border rounded-xl text-sm font-medium">
              Cancel
            </button>
            <button type="submit" disabled={isLeftSubmitting} className="flex-1 py-2.5 bg-surface rounded-xl text-sm font-medium flex items-center justify-center">
              {isLeftSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>;
};
const PaletteForm = ({
  showForm,
  isEditing,
  form,
  setForm,
  isSubmitting,
  onFileChange,
  onSubmit,
  onClose
}) => {
  if (!showForm) return null;
  return <div className="rounded-2xl w-full shadow-md border-2 overflow-hidden mb-8">
      <div className="px-6 py-4 border-b flex justify-between items-center">
          <h2 className="text-base font-bold">
            {isEditing ? 'Update Material Specification' : '🆕 Append New Material Leaf'}
          </h2>
          <button onClick={onClose} className=""><X size={18} /></button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">Structural Sub Category</label>
            <select value={form.subCategory} onChange={e => setForm({
            ...form,
            subCategory: e.target.value
          })} className="w-full border rounded-xl px-3.5 py-2 text-sm">
              {SUB_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">Material Component Title</label>
            <input type="text" value={form.title} onChange={e => setForm({
            ...form,
            title: e.target.value
          })} placeholder="e.g., Brushed Oak Veneer" className="w-full border rounded-xl px-3.5 py-2 text-sm" required />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">Look / Product Finish</label>
            <input type="text" value={form.look} onChange={e => setForm({
            ...form,
            look: e.target.value
          })} placeholder="e.g., Matte Textured Finish" className="w-full border rounded-xl px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">Specification Breakdown Details</label>
            <textarea value={form.description} onChange={e => setForm({
            ...form,
            description: e.target.value
          })} placeholder="Describe architectural layout configurations..." rows={3} className="w-full border rounded-xl px-3.5 py-2 text-sm resize-none" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">Image Asset</label>
            <div className="border-2 border-dashed rounded-xl p-4 transition-colors relative flex flex-col items-center justify-center">
              <input type="file" accept="image/*" onChange={onFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
              <ImageIcon className="mb-1" size={24} />
              <span className="text-xs font-medium">Click to upload image asset</span>
            </div>
            {form.preview && <div className="mt-3 relative rounded-xl overflow-hidden border aspect-[16/9] bg-surface">
                <img loading="lazy" decoding="async" src={form.preview} alt="preview asset" className="w-full h-full object-cover" />
              </div>}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border rounded-xl text-sm font-medium">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="flex-1 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center">
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : isEditing ? 'Update Leaf' : 'Deploy Asset'}
            </button>
          </div>
        </form>
    </div>;
};
export default PaletteForm;
