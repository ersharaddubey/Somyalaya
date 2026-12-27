import { REGIONS } from '../../../lib/explore';
import React from 'react';
import ImageUpload from '../../../components/common/ImageUpload';
import { CATEGORIES_DATA, SERVICES_LIST } from './portfolioData';
export default function PortfolioForm({
  form,
  setForm,
  isEditing,
  existingGallery,
  removeExistingGalleryImage,
  galleryUrls,
  removeNewGalleryImage,
  handleGalleryUploadSuccess,
  handleServiceChange,
  addFaq,
  removeFaq,
  updateFaq,
  handleSavePortfolio,
  handleCancel,
  saving,
  showMsg,
  imgSrc
}) {
  return <div className="rounded-2xl border p-6 mb-8 space-y-6 shadow-sm">
      <h3 className="text-lg font-medium border-b pb-3">
        {isEditing ? '✏️ Edit Project' : 'New Project'}
      </h3>

      
      <div>
        <p className="text-xs uppercase mb-3 tracking-wider font-semibold">Category & Style</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs block mb-1">Main Category *</label>
            <select value={form.category} onChange={e => setForm({
            ...form,
            category: e.target.value,
            subCategory: ''
          })} className="w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none font-medium">
              <option value="">Select Main Category</option>
              {Object.keys(CATEGORIES_DATA).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs block mb-1">Sub-Category *</label>
            <select value={form.subCategory} onChange={e => setForm({
            ...form,
            subCategory: e.target.value
          })} disabled={!form.category} className="w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none font-medium">
              <option value="">{form.category ? `Select ${form.category} Specialization` : 'First select Main Category'}</option>
              {form.category && CATEGORIES_DATA[form.category]?.map(sc => <option key={sc} value={sc}>{sc}</option>)}
            </select>
          </div>
        </div>
      </div>

      
      <div>
        <label className="text-xs block mb-1">Regional style (shows in the regional gallery)</label>
        <select value={form.region || ''} onChange={e => setForm({ ...form, region: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border text-sm font-medium">
          <option value="">None</option>
          {Object.keys(REGIONS).map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      <div className="p-4 rounded-xl border">
        <label className="text-xs font-bold uppercase tracking-wider block mb-3">
          🛠️ Associated Services
          {form.services.length > 0 && <span className="ml-2 normal-case font-normal">({form.services.length} selected)</span>}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ={SERVICES_LIST.map(service => {
          const isChecked = form.services.includes(service);
          return <label key={service} className={`flex items-start gap-2.5 p-2 rounded-lg border cursor-pointer select-none transition text-sm font-medium
                  ${isChecked ? '  ' : '   bg-surface'}`}>
                <input type="checkbox" checked={isChecked} onChange={() => handleServiceChange(service)} className="mt-0.5 w-4 h-4 rounded" />
                <span>{service}</span>
              </label>;
        })}
        </div>
      </div>

      
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <input type="checkbox" id="featured" checked={form.isFeatured} onChange={e => setForm({
          ...form,
          isFeatured: e.target.checked
        })} className="w-4 h-4" />
          <label htmlFor="featured" className="text-sm select-none font-medium">Mark as Featured Project</label>
        </div>
        <div>
          <label className="text-xs block mb-1">Case Study Description</label>
          <textarea rows={3} value={form.description} onChange={e => setForm({
          ...form,
          description: e.target.value
        })} className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none resize-none" placeholder="Project ka details aur specifications likhein..." />
        </div>
      </div>

      
      <div className="p-4 rounded-xl border border-dashed">
        <p className="text-xs uppercase mb-3 tracking-wider font-semibold">📸 Project Image Gallery</p>
        
        {isEditing && existingGallery.length > 0 && <div className="mb-4">
            <p className="text-xs font-medium mb-2">Saved Images — hover to remove:</p>
            <div className="flex flex-wrap gap-3">
              {existingGallery.map((url, idx) => <div key={idx} className="relative h-20 w-20 shrink-0 border-2 rounded-xl overflow-hidden group shadow-sm">
                  <img loading="lazy" decoding="async" src={imgSrc(url)} className="h-full w-full object-cover" alt="" onError={e => {
              e.target.src = '';
            }} />
                  <button type="button" onClick={() => removeExistingGalleryImage(url)} className="absolute inset-0 text-sm opacity-0 group-hover:opacity-100 transition flex items-center justify-center font-bold">✕</button>
                </div>)}
            </div>
          </div>}

        {galleryUrls.length > 0 && <div className="mb-4">
            <p className="text-xs font-semibold mb-2">✅ New Uploads ({galleryUrls.length}):</p>
            <div className="flex flex-wrap gap-3">
              {galleryUrls.map((url, idx) => <div key={idx} className="relative h-20 w-20 shrink-0 border-2 rounded-xl overflow-hidden ring-2 group shadow-sm">
                  <img loading="lazy" decoding="async" src={url} className="h-full w-full object-cover" alt="" />
                  <button type="button" onClick={() => removeNewGalleryImage(url)} className="absolute inset-0 text-sm opacity-0 group-hover:opacity-100 transition flex items-center justify-center font-bold">✕</button>
                </div>)}
            </div>
          </div>}

        <ImageUpload mode="multiple" fieldName="images" label="Images upload karein" onSuccess={handleGalleryUploadSuccess} onError={err => showMsg(`Upload failed: ${err}`, 'error')} />
      </div>

      
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs uppercase tracking-wider font-semibold">💬 FAQs</p>
          <button type="button" onClick={addFaq} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-surface transition">+ Add FAQ</button>
        </div>
        {form.faqs.length === 0 ? <div className="border border-dashed rounded-xl p-6 text-center">
            <p className="text-sm">There is no FAQ</p>
          </div> : <div className="space-y-3">
            {form.faqs.map((faq, idx) => <div key={idx} className="border rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider">FAQ #{idx + 1}</span>
                  <button type="button" onClick={() => removeFaq(idx)} className="text-xs px-2 py-1 rounded-lg transition">Remove</button>
                </div>
                <input type="text" value={faq.question} onChange={e => updateFaq(idx, 'question', e.target.value)} placeholder="Question..." className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none" />
                <textarea rows={2} value={faq.answer} onChange={e => updateFaq(idx, 'answer', e.target.value)} placeholder="Answer..." className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none resize-none" />
              </div>)}
          </div>}
      </div>

      
      <div className="flex gap-3 pt-2">
        <button onClick={handleSavePortfolio} disabled={saving} className="flex-[2] py-3 rounded-xl text-sm font-medium bg-surface transition bg-surface disabled:cursor-not-allowed">
          {saving ? 'Saving...' : isEditing ? 'Update Project' : 'Save Project'}
        </button>
        <button type="button" onClick={handleCancel} className="flex-1 py-3 bg-surface font-medium rounded-xl text-sm bg-surface transition">Cancel</button>
      </div>
    </div>;
}
