import React from 'react';
import { parseServices } from './portfolioData';
export default function PortfolioCard({
  item,
  handleEditClick,
  handleDelete,
  openLightbox,
  expandedFaqs,
  toggleFaqExpand,
  imgSrc
}) {
  const servicesList = parseServices(item.services);
  const itemFaqs = Array.isArray(item.faqs) ? item.faqs : [];
  const images = Array.isArray(item.galleryUrls) ? item.galleryUrls : [];
  return <div className="bg-babyblossom rounded-2xl border border-onionwhite shadow-sm overflow-hidden">
      
      
      <div className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 bg-babyblossom/40 border-b border-onionwhite">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-obsidianplum text-white text-[10px] tracking-wider font-bold px-2.5 py-0.5 rounded-md uppercase">
              {item.category || 'No Category'}
            </span>
            {item.subCategory && <span className="bg-onionwhite text-greycarmine text-xs px-2 py-0.5 rounded-md font-medium">{item.subCategory}</span>}
            {item.isFeatured && <span className="bg-creamypeach border text-creamypeach text-xs px-2 py-0.5 rounded-full font-medium">⭐ Featured</span>}
          </div>

          {servicesList.length > 0 && <div className="flex flex-wrap gap-1.5 mt-2">
              {servicesList.map((s, i) => <span key={i} className="bg-onionwhite text-greycarmine text-[10px] px-2 py-0.5 rounded-md font-medium border border-onionwhite/60">🛠️ {s}</span>)}
            </div>}

          {item.description && <div className="mt-3">
              <p className="text-xs uppercase text-greycarmine font-bold tracking-wider">Case Study</p>
              <p className="text-sm text-greycarmine mt-0.5 break-words">{item.description}</p>
            </div>}
        </div>

        
        <div className="shrink-0 flex items-center gap-2 self-end sm:self-start">
          <button type="button" onClick={() => handleEditClick(item)} className="text-xs text-greycarmine hover:text-black border border-onionwhite bg-babyblossom px-3 py-1.5 rounded-lg transition font-medium shadow-sm">✏️ Edit</button>
          <button type="button" onClick={() => handleDelete(item._id)} className="text-xs text-red-500 hover:text-red-700 border border-red-100 bg-red-50/40 px-3 py-1.5 rounded-lg transition font-medium">Delete</button>
        </div>
      </div>

      
      <div className="p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-greycarmine mb-3">📸 Project Gallery</p>
        {images.length > 0 ? <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {images.map((img, index) => <div key={index} className="relative aspect-square group overflow-hidden rounded-lg border bg-babyblossom shadow-sm cursor-pointer" onClick={() => openLightbox(images, index)}>
                <img src={imgSrc(img)} alt="" className="w-full h-full object-cover transition duration-300 group-hover:scale-110" onError={e => {
            e.target.style.display = 'none';
            e.target.parentElement.innerHTML = '<div class="text-greycarmine text-xs">No img</div>';
          }} />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition flex items-center justify-center">
                  <span className="text-white text-xs opacity-0 group-hover:opacity-100 font-semibold drop-shadow">View</span>
                </div>
              </div>)}
          </div> : <div className="border border-dashed border-onionwhite rounded-xl p-6 text-center">
            <p className="text-greycarmine text-sm">Koi gallery image nahi hai</p>
          </div>}
      </div>

      
      {itemFaqs.length > 0 && <div className="px-5 pb-5 pt-3 border-t border-onionwhite bg-babyblossom/30 font-medium">
          <p className="text-xs font-bold uppercase tracking-wider text-greycarmine mb-3">💬 FAQs</p>
          <div className="space-y-2">
            {itemFaqs.map((faq, idx) => {
          const key = `${item._id}-${idx}`;
          const isOpen = !!expandedFaqs[key];
          return <div key={idx} className="border border-onionwhite rounded-xl overflow-hidden bg-babyblossom">
                  <button type="button" onClick={() => toggleFaqExpand(item._id, idx)} className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-babyblossom transition">
                    <span className="text-sm font-medium text-obsidianplum pr-4">{faq.question}</span>
                    <span className={`text-greycarmine text-lg shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`}>+</span>
                  </button>
                  {isOpen && <div className="px-4 pb-4 pt-1 border-t border-onionwhite bg-babyblossom/50">
                      <p className="text-sm text-greycarmine leading-relaxed">{faq.answer}</p>
                    </div>}
                </div>;
        })}
          </div>
        </div>}
    </div>;
}
