import { useState } from 'react';
import { ThumbsUp, MessageSquare, Send, Quote, ChevronDown, X, ChevronLeft, ChevronRight } from 'lucide-react';
import TestimonialForm from './TestimonialForm';

export default function ProjectFeed({
  designer,
  imgSrc,
  likes,
  handleLikeToggle,
  activeTestimonialBox,
  setActiveTestimonialBox,
  handleAddTestimonial,
  customTestimonials,
  handleShareProject
}) {
  const [expandedFaqs, setExpandedFaqs] = useState({});
  const [lightboxData, setLightboxData] = useState({ isOpen: false, images: [], currentIndex: 0 });

  // 🛠️ प्रोफाइल इमेज पाथ को रिज़ॉल्व करने के लिए फिक्स लॉजिक
  const imagePath = designer?.avatar || designer?.profileImage;
  const resolvedImgSrc = imagePath
    ? imagePath.startsWith('data:image')
      ? imagePath // Base64 string ko direct inject karein
      : imgSrc(imagePath) // URL paths ko process hone dein
    : null;

  const toggleFaq = (projectIdx, faqIdx) => {
    const key = `${projectIdx}-${faqIdx}`;
    setExpandedFaqs(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const openLightbox = (imagesArray, index) => {
    setLightboxData({
      isOpen: true,
      images: imagesArray,
      currentIndex: index
    });
  };

  const handlePrevImage = (e) => {
    e.stopPropagation();
    setLightboxData(prev => ({
      ...prev,
      currentIndex: prev.currentIndex === 0 ? prev.images.length - 1 : prev.currentIndex - 1
    }));
  };

  const handleNextImage = (e) => {
    e.stopPropagation();
    setLightboxData(prev => ({
      ...prev,
      currentIndex: prev.currentIndex === prev.images.length - 1 ? 0 : prev.currentIndex + 1
    }));
  };

  if (!designer?.portfolio?.length) return null;

  return (
    <div className="w-full space-y-10">
      
      <div className="flex items-center justify-between border-b border-onionwhite pb-4">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-greycarmine flex items-center gap-3">
          <span className="w-1 h-4 bg-obsidianplum rounded-full" />
          Architecture Case Feed
        </h2>
        <span className="text-xs font-medium text-greycarmine bg-babyblossom px-3 py-1 rounded-full border border-onionwhite">
          {designer.portfolio.length} Projects
        </span>
      </div>

      {designer.portfolio.map((item, i) => {
        const isOpen = activeTestimonialBox === i;
        const itemFaqs = Array.isArray(item.faqs) ? item.faqs : [];
        const parseServices = services => {
          if (!services) return [];
          if (Array.isArray(services)) return services;
          return services.split(',').map(s => s.trim()).filter(Boolean);
        };
        const servicesList = parseServices(item.services);
        const imageCount = item.galleryUrls?.length || 0;

        return (
          <div key={i} id={`project-case-${i}`} className="bg-babyblossom rounded-2xl border border-onionwhite/80 overflow-hidden shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] flex flex-col scroll-mt-24 transition-all duration-300 hover:shadow-[0_8px_30px_-6px_rgba(0,0,0,0.08)]">
            
            <div className="p-6 pb-4 flex justify-between items-center">
              <div className="flex gap-4 items-center">
                
                {/* 🛠️ फिक्स: यहाँ अब गोल अवतार इमेज सही resolvedImgSrc पाथ से आएगी */}
                <div className="w-11 h-11 rounded-full overflow-hidden bg-zinc-800 border border-onionwhite shadow-inner flex items-center justify-center">
                  {resolvedImgSrc ? (
                    <img 
                      src={resolvedImgSrc} 
                      className="w-full h-full object-cover" 
                      alt={designer?.name} 
                    />
                  ) : (
                    <span className="text-sm font-extrabold text-white">
                      {designer?.name ? designer.name.charAt(0).toUpperCase() : 'S'}
                    </span>
                  )}
                </div>

                <div>
                  <h4 className="text-sm font-bold text-obsidianplum tracking-tight">{designer?.name}</h4>
                  <p className="text-[11px] font-semibold text-greycarmine uppercase tracking-wider mt-0.5">
                    Project {String(i + 1).padStart(2, '0')} • <span className="text-greycarmine">{item.category || 'Interior Design'}</span>
                    {item.subCategory && <span className="text-greycarmine normal-case font-normal">{' — '}{item.subCategory}</span>}
                  </p>
                </div>
              </div>
              {item.isFeatured && (
                <span className="bg-onionwhite/70 border border-amber-200/60 text-amber-800 font-bold px-2.5 py-1 rounded-md text-[10px] uppercase tracking-wider shadow-sm">
                  ★ Featured
                </span>
              )}
            </div>

            <div className="px-6 pb-4">
              <h3 className="text-base font-bold text-obsidianplum tracking-tight leading-snug">{item.title}</h3>
              {item.description && <p className="text-sm text-greycarmine mt-2 leading-relaxed font-normal">{item.description}</p>}
            </div>

            {servicesList.length > 0 && (
              <div className="px-6 pb-4 flex flex-wrap gap-2">
                {servicesList.map((s, idx) => (
                  <span key={idx} className="bg-babyblossom text-greycarmine text-[11px] px-3 py-1 rounded-full font-medium border border-onionwhite/50 hover:bg-onionwhite transition cursor-default">
                    {s}
                  </span>
                ))}
              </div>
            )}

            {item.galleryUrls && imageCount > 0 && (
              <div className="px-6 pb-6">
                <p className="text-[10px] font-bold uppercase tracking-widest text-greycarmine mb-3">
                  Project Gallery ({imageCount} {imageCount === 1 ? 'Image' : 'Images'})
                </p>
                
                <div className={`grid gap-4 ${imageCount === 1 ? 'grid-cols-1 max-w-2xl' : imageCount === 2 ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'}`}>
                  {item.galleryUrls.map((img, index) => (
                    <div 
                      key={index} 
                      className={`relative group overflow-hidden rounded-xl border border-onionwhite/60 bg-babyblossom shadow-sm cursor-pointer ${imageCount === 1 ? 'aspect-[16/10]' : 'aspect-[4/3]'}`} 
                      onClick={() => openLightbox(item.galleryUrls, index)}
                    >
                      <img src={imgSrc(img)} alt={`Gallery ${index + 1}`} className="w-full h-full object-cover transition duration-500 group-hover:scale-102" />
                      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition duration-300 flex items-center justify-center">
                        <span className="bg-babyblossom/90 backdrop-blur-sm text-obsidianplum text-xs font-semibold px-3 py-1.5 rounded-full shadow-md transform translate-y-2 group-hover:translate-y-0 transition duration-300">
                          View Image
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {itemFaqs.length > 0 && (
              <div className="px-6 pb-6 border-t border-onionwhite pt-6 bg-babyblossom/20">
                <p className="text-[11px] font-bold uppercase tracking-widest text-greycarmine mb-4 flex items-center gap-2">
                  <MessageSquare size={13} className="text-greycarmine" />
                  Project Q&A
                  <span className="normal-case font-medium text-greycarmine/80">({itemFaqs.length})</span>
                </p>
                <div className="space-y-2.5 max-w-3xl">
                  {itemFaqs.map((faq, faqIdx) => {
                    const key = `${i}-${faqIdx}`;
                    const isExpanded = !!expandedFaqs[key];
                    return (
                      <div key={faqIdx} className="border border-onionwhite/80 rounded-xl overflow-hidden bg-babyblossom shadow-2xs transition-all duration-200">
                        <button type="button" onClick={() => toggleFaq(i, faqIdx)} className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-babyblossom/60 transition">
                          <span className="text-xs font-bold text-obsidianplum pr-4 tracking-tight">{faq.question}</span>
                          <ChevronDown size={16} className={`text-greycarmine shrink-0 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-obsidianplum' : ''}`} />
                        </button>
                        {isExpanded && (
                          <div className="px-5 pb-4 pt-1.5 border-t border-onionwhite bg-babyblossom/30">
                            <p className="text-xs text-greycarmine leading-relaxed font-normal">{faq.answer}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mx-6 py-3 flex justify-between items-center text-xs text-greycarmine border-b border-onionwhite font-medium">
              <div className="flex items-center gap-2 bg-babyblossom px-2.5 py-1 rounded-full border border-onionwhite">
                <span className="text-[11px]">👍</span>
                <span className="text-greycarmine font-semibold">{likes[i]?.count || 0} Likes</span>
              </div>
              <span className="text-[11px] tracking-wider uppercase font-bold text-emerald-600 flex items-center gap-1">
                ✓ Verified Blueprint
              </span>
            </div>

            <div className="grid grid-cols-3 text-xs text-greycarmine bg-babyblossom/40 font-semibold border-b border-onionwhite/50">
              <button onClick={() => handleLikeToggle(i)} className={`py-3.5 hover:bg-onionwhite/50 flex justify-center items-center gap-2 border-r border-onionwhite transition ${likes[i]?.liked ? 'text-blueloneliness font-bold bg-blueloneliness/10' : ''}`}>
                <ThumbsUp size={14} className={likes[i]?.liked ? 'fill-blueloneliness text-blueloneliness' : 'text-greycarmine'} />
                Like
              </button>
              <button onClick={() => setActiveTestimonialBox(isOpen ? null : i)} className={`py-3.5 hover:bg-onionwhite/50 flex justify-center items-center gap-2 border-r border-onionwhite transition ${isOpen ? 'bg-onionwhite text-obsidianplum font-bold' : ''}`}>
                <MessageSquare size={14} className={isOpen ? 'text-obsidianplum' : 'text-greycarmine'} />
                Testimonial
              </button>
              <button onClick={() => handleShareProject(i)} className="py-3.5 hover:bg-onionwhite/50 flex justify-center items-center gap-2 transition hover:text-obsidianplum">
                <Send size={14} className="text-greycarmine" />
                Share
              </button>
            </div>

            <div id={`testimonial-box-${i}`} className="w-full">
              <TestimonialForm isOpen={isOpen} onClose={() => setActiveTestimonialBox(null)} onSubmit={data => handleAddTestimonial(i, data)} />
            </div>

            {(item.testimonial || customTestimonials[i]?.length > 0) && (
              <div className="mx-6 mt-4 mb-5 space-y-3">
                {item.testimonial && (
                  <div className="bg-babyblossom p-4 rounded-xl flex gap-3 border border-onionwhite/60 shadow-2xs">
                    <Quote size={16} className="text-greycarmine shrink-0 mt-0.5" />
                    <p className="text-xs italic text-greycarmine leading-relaxed">"{item.testimonial}"</p>
                  </div>
                )}
                {customTestimonials[i]?.map((t, idx) => (
                  <div key={idx} className="bg-onionwhite/40 p-4 rounded-xl flex gap-3 border border-amber-100/80 shadow-2xs">
                    <Quote size={16} className="text-amber-300 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs italic text-obsidianplum font-medium leading-relaxed">"{t.text}"</p>
                      <p className="text-[10px] uppercase tracking-wider text-amber-800 font-bold mt-2">— {t.clientName}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        );
      })}

{/* Lightbox Slider Component */}
{lightboxData.isOpen && (
  <div 
    className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4 sm:p-8 select-none" 
    onClick={() => setLightboxData({ isOpen: false, images: [], currentIndex: 0 })}
  >
    
    {/* Main Slider Wrapper - इसके relative होने की वजह से क्रॉस बटन अब इसी के कोने पर रहेगा */}
    <div className="relative w-full max-w-5xl flex items-center justify-center px-4 sm:px-16 h-[75vh]">
      
      {/* ❌ Fixed Cross Button - अब ये फ्रेम के ठीक ऊपर राइट साइड में सेट रहेगा */}
      <button 
        className="absolute -top-3 right-4 sm:right-16 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-all duration-200 z-[60] cursor-pointer shadow-lg border border-white/10"
        onClick={(e) => {
          e.stopPropagation();
          setLightboxData({ isOpen: false, images: [], currentIndex: 0 });
        }}
      >
        <X size={18} />
      </button>

      {/* Left Arrow */}
      {lightboxData.images.length > 1 && (
        <button 
          className="absolute left-0 text-white/80 hover:text-white bg-white/5 hover:bg-white/10 active:scale-95 p-3 rounded-full transition-all focus:outline-none z-55 cursor-pointer"
          onClick={handlePrevImage}
        >
          <ChevronLeft size={28} />
        </button>
      )}

      {/* Fixed Image Frame Container */}
      <div className="w-full h-full flex items-center justify-center p-2 bg-zinc-900/30 rounded-2xl border border-white/5 shadow-2xl overflow-hidden">
        <img 
          src={imgSrc(lightboxData.images[lightboxData.currentIndex])} 
          className="max-w-full max-h-full rounded-xl object-contain transition-all duration-300" 
          alt="Enlarged Project View" 
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      {/* Right Arrow */}
      {lightboxData.images.length > 1 && (
        <button 
          className="absolute right-0 text-white/80 hover:text-white bg-white/5 hover:bg-white/10 active:scale-95 p-3 rounded-full transition-all focus:outline-none z-55 cursor-pointer"
          onClick={handleNextImage}
        >
          <ChevronRight size={28} />
        </button>
      )}
    </div>

    {/* Counter Badge */}
    <div className="mt-4 bg-black/40 border border-white/10 px-4 py-1.5 rounded-full text-xs font-bold text-white/80 tracking-wider">
      {lightboxData.currentIndex + 1} / {lightboxData.images.length}
    </div>
  </div>
)}

   
    </div>
  );
}