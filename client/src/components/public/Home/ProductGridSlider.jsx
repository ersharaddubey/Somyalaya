import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { fetchUnsplashImages } from '../../../services/unsplashService';
import { mediaUrl } from '../../../utils/media';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const ProductGridSlider = ({
  sectionTitle,
  categorySlug,
  showcases = [],
  externalLoading = false
}) => {
  const scrollContainerRef = useRef(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [localShowcases, setLocalShowcases] = useState(showcases);
  const [fallbackLoading, setFallbackLoading] = useState(false);
  const currentCategoryQuery = categorySlug || sectionTitle || '';
  useEffect(() => {
    let isCurrent = true;
    if (showcases && showcases.length > 0) {
      setLocalShowcases(showcases);
      setFallbackLoading(false);
      return;
    }
    if (externalLoading || !currentCategoryQuery) {
      setFallbackLoading(false);
      return;
    }
    const loadFallback = async () => {
      setFallbackLoading(true);
      try {
        const images = await fetchUnsplashImages(currentCategoryQuery, 8);
        if (isCurrent && images && images.length > 0) setLocalShowcases(images);
      } catch (err) {
        console.warn('Fallback imagery failed:', err);
      } finally {
        if (isCurrent) setFallbackLoading(false);
      }
    };
    loadFallback();
    return () => { isCurrent = false; };
  }, [showcases, currentCategoryQuery, externalLoading]);
  const scrollOneStep = direction => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const card = container.firstChild;
    if (!card) return;
    const step = card.getBoundingClientRect().width + 24;
    container.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth'
    });
  };
  const getImageUrl = item => {
    if (!item) return '';
    if (item.image) {
      if (item.image.startsWith('http://') || item.image.startsWith('https://')) return item.image;
      return mediaUrl(item.image);
    }
    return item.img || '';
  };
  if (!externalLoading && !fallbackLoading && (!localShowcases || localShowcases.length === 0)) return null;
  const showSkeleton = externalLoading || fallbackLoading;
  return <>
      <section className="py-8 select-none relative group/section max-w-[1440px] mx-auto px-6 md:px-16 bg-bg text-ink">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl md:text-2xl font-bold tracking-tight uppercase">
            {sectionTitle}
          </h2>
          <Link to={`/all-materials?category=${encodeURIComponent(currentCategoryQuery)}`} className="text-sm font-semibold text-brand hover:text-brand-hover transition-colors">
            See All
          </Link>
        </div>

        
        {showSkeleton && <div className="flex gap-6 overflow-hidden py-2">
            {[...Array(4)].map((_, i) => <div key={i} className="flex-shrink-0 w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)]">
                <div className="h-52 rounded-xl bg-surface animate-pulse mb-3" />
                <div className="h-4 w-3/4 bg-surface animate-pulse rounded mb-2" />
                <div className="h-3 w-1/2 bg-surface animate-pulse rounded" />
              </div>)}
          </div>}

        {!showSkeleton && localShowcases.length > 0 && <div className="relative px-2">
            <button type="button" onClick={() => scrollOneStep('prev')} className="absolute left-[-15px] top-1/2 -translate-y-1/2 h-10 w-10 rounded-full border border-line flex items-center justify-center bg-surface text-ink transition-all hover:bg-brand-soft hover:text-brand shadow-md z-10 opacity-0 group-hover/section:opacity-100">
              <ChevronLeft size={20} strokeWidth={2.5} />
            </button>

            <div ref={scrollContainerRef} className="flex gap-6 overflow-x-auto scroll-smooth no-scrollbar py-2 sy-horizontal-scroll" >
              {localShowcases.slice(0, 8).map((space, idx) => <div key={space._id || space.id || idx} onClick={() => setSelectedItem(space)} className="snap-start flex-shrink-0 w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] rounded-xl overflow-hidden cursor-pointer group bg-surface text-ink border border-line shadow-sm hover:border-brand hover:shadow-md transition-all">
                  <div className="h-52 w-full rounded-xl overflow-hidden border border-line bg-surface-soft mb-3">
                    {getImageUrl(space) ? <img loading="lazy" decoding="async" src={getImageUrl(space)} alt={space.title || 'Interior'} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" onError={e => {
                e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center  text-sm">No image</div>';
              }} /> : <div className="w-full h-full flex items-center justify-center text-sm">No image</div>}
                  </div>
                  <div className="px-3 pb-4 pt-1">
                    <h4 className="font-semibold text-base tracking-tight transition-colors line-clamp-1 uppercase">
                      {space.title || 'Untitled'}
                    </h4>
                    {(space.type || space.look) && <p className="text-xs text-muted mt-0.5 uppercase tracking-wide">
                        {space.type || space.look}
                      </p>}
                  </div>
                </div>)}
            </div>

            <button type="button" onClick={() => scrollOneStep('next')} className="absolute right-[-15px] top-1/2 -translate-y-1/2 h-10 w-10 rounded-full border border-line flex items-center justify-center bg-surface text-ink transition-all hover:bg-brand-soft hover:text-brand shadow-md z-10 opacity-0 group-hover/section:opacity-100">
              <ChevronRight size={20} strokeWidth={2.5} />
            </button>
          </div>}
      </section>

      
      {selectedItem && <div className="fixed inset-0 bg-ink/60 z-[999] flex items-center justify-center  p-4" onClick={() => setSelectedItem(null)}>
          <div className="bg-surface text-ink border border-line w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="relative h-64 w-full bg-surface">
              {getImageUrl(selectedItem) && <img loading="lazy" decoding="async" src={getImageUrl(selectedItem)} alt={selectedItem.title} className="w-full h-full object-cover" />}
              <button onClick={() => setSelectedItem(null)} className="absolute top-4 right-4 h-9 w-9 rounded-full border border-line bg-surface text-ink flex items-center justify-center shadow-md hover:bg-brand-soft">
                <X size={18} />
              </button>
            </div>
            <div className="p-8">
              <h3 className="text-2xl font-black uppercase tracking-tight">{selectedItem.title}</h3>
              <p className="text-sm text-brand font-semibold mt-1 uppercase">
                {selectedItem.type || selectedItem.look}
              </p>
              <p className="text-sm text-ink-soft mt-4 leading-relaxed">
                {selectedItem.description || 'No description provided.'}
              </p>
              <div className="mt-8">
                <Link to={`/all-materials?category=${encodeURIComponent(selectedItem.category || currentCategoryQuery)}`} className="sy-button-primary block text-center font-bold text-xs uppercase py-4" onClick={() => setSelectedItem(null)}>
                  Explore Category
                </Link>
              </div>
            </div>
          </div>
        </div>}
      
    </>;
};
export default ProductGridSlider;
