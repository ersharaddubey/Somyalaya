import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fetchUnsplashImages } from '../../../services/unsplashService';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const getImageUrl = (item) => {
  if (!item?.image) return '';
  if (item.image.startsWith('http')) return item.image;
  return `${BASE_URL}${item.image.startsWith('/') ? item.image : `/${item.image}`}`;
};

const PortfolioSlider = ({ portfolios = [] }) => {
  const sliderRef = useRef(null);
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (portfolios && portfolios.length > 0) {
        setSlides(portfolios);
        setLoading(false);
        return;
      }
      try {
        const imgs = await fetchUnsplashImages('luxury interior design showcase', 8);
        setSlides(imgs.map((img, i) => ({
          _id: `portfolio-${i}`,
          title: img.title || 'Interior Showcase',
          description: img.description || 'A curated interior design showcase.',
          image: img.image,
          look: img.look || 'Premium Design',
          designer: img.description?.split('Photo by')[1]?.trim() || 'Somyalaya Studio',
        })));
      } catch (err) {
        console.warn('PortfolioSlider fallback failed:', err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [portfolios]);

  const scroll = (dir) => {
    const el = sliderRef.current;
    if (!el) return;
    const card = el.firstChild;
    if (!card) return;
    const step = card.getBoundingClientRect().width + 24;
    el.scrollBy({ left: dir === 'next' ? step : -step, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <section className="py-16 bg-babyblossom">
        <div className="max-w-[1440px] mx-auto px-6 md:px-16">
          <div className="flex gap-6 overflow-hidden">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex-shrink-0 w-full sm:w-[calc(50%-12px)] lg:w-[calc(33%-16px)]">
                <div className="h-72 rounded-2xl bg-onionwhite animate-pulse mb-4" />
                <div className="h-4 w-2/3 bg-onionwhite animate-pulse rounded mb-2" />
                <div className="h-3 w-1/2 bg-onionwhite animate-pulse rounded" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!slides.length) return null;

  return (
    <section className="py-16 bg-babyblossom select-none">
      <div className="max-w-[1440px] mx-auto px-6 md:px-16">

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-6 mb-12">
          <div>
            <span className="text-creamypeach font-bold text-[10px] uppercase tracking-[0.3em] block mb-2">
              Designer Showcase
            </span>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter leading-none">
              <span className="font-light italic text-creamypeach">Curated Portfolio Works</span>
            </h2>
            <p className="text-[11px] text-babyblossom0 font-bold uppercase tracking-wider mt-2.5">
              Explore our finest interior design projects
            </p>
          </div>
          <div className="flex gap-2 self-end lg:self-auto">
            <button onClick={() => scroll('prev')} className="h-12 w-12 rounded-xl bg-obsidianplum border border-obsidianplum flex items-center justify-center text-white hover:bg-creamypeach transition-all active:scale-95 shadow-md cursor-pointer">
              <ChevronLeft size={20} />
            </button>
            <button onClick={() => scroll('next')} className="h-12 w-12 rounded-xl bg-obsidianplum border border-obsidianplum flex items-center justify-center text-white hover:bg-creamypeach transition-all active:scale-95 shadow-md cursor-pointer">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Slider */}
        <div className="relative group/slider">
          <div
            ref={sliderRef}
            className="flex gap-6 overflow-x-auto scroll-smooth no-scrollbar py-4 px-2"
            style={{ scrollSnapType: 'x mandatory' }}
          >
            {slides.map((item, idx) => (
              <Link
                key={item._id || idx}
                to="/designers"
                className="snap-start flex-shrink-0 w-full sm:w-[calc(50%-12px)] lg:w-[calc(33%-16px)] group rounded-2xl overflow-hidden bg-onionwhite border border-border-glass-light hover:border-creamypeach-dark/40 hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer"
              >
                {/* Image */}
                <div className="relative h-64 w-full overflow-hidden bg-onionwhite">
                  {getImageUrl(item) ? (
                    <img
                      src={getImageUrl(item)}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      onError={e => { e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-greycarmine text-sm">No image</div>'; }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-greycarmine text-sm">No image</div>
                  )}
                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-obsidianplum/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <ExternalLink size={28} className="text-white" />
                  </div>
                  {/* Look badge */}
                  {item.look && (
                    <span className="absolute top-3 left-3 bg-onionwhite/90 backdrop-blur-sm text-creamypeach text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-md border border-onionwhite shadow-sm">
                      {item.look}
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="p-5">
                  <h4 className="font-black text-sm uppercase tracking-wide text-obsidianplum group-hover:text-creamypeach transition-colors leading-snug line-clamp-1 mb-1">
                    {item.title}
                  </h4>
                  {item.designer && (
                    <p className="text-[10px] text-babyblossom0 font-bold uppercase tracking-wider mb-2">
                      By {item.designer}
                    </p>
                  )}
                  {item.description && (
                    <p className="text-[11px] text-greycarmine leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {/* Fade edges */}
          <div className="absolute top-0 left-0 h-full w-12 bg-gradient-to-r from-babyblossom to-transparent pointer-events-none" />
          <div className="absolute top-0 right-0 h-full w-12 bg-gradient-to-l from-babyblossom to-transparent pointer-events-none" />
        </div>

      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
          .line-clamp-1 { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
          .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        `
      }} />
    </section>
  );
};

export default PortfolioSlider;