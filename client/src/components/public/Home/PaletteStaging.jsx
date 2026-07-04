import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Layers, Loader2, ImageIcon, ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fetchUnsplashImages } from '../../../services/unsplashService';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const API = {
  getAll: () => axios.get(`${BASE_URL}/api/materials/staging`)
};
const SUB_CATEGORIES = ['ALL', 'MODULAR KITCHEN', 'MASTER BEDROOM', 'LIVING ROOM', 'BATHROOM', 'DINING ROOM', 'GUEST BEDROOM', 'KIDS BEDROOM', 'WARDROBE', 'CROCKERY UNITS', 'HOME BAR', 'KITCHEN SINKS', 'SPACE SAVING', 'HOME OFFICE', 'FOYER', 'WALL DECOR', 'WALL PAINT', 'WALLPAPER', 'FLOORING', 'TILES', 'FALSE CEILING', 'TV UNIT', 'POOJA ROOM', 'STUDY ROOM', 'WINDOW', 'DOOR', 'STAIRCASE', 'BALCONY'];
const MIN_ITEMS_BEFORE_FALLBACK = 8; // agar backend se itne se kam items mile, Unsplash se bharo
const getImageUrl = item => {
  if (!item?.image) return null;
  if (item.image.startsWith('http://') || item.image.startsWith('https://')) return item.image;
  return `${BASE_URL}${item.image.startsWith('/') ? item.image : '/' + item.image}`;
};
const PaletteStaging = () => {
  const navigate = useNavigate();
  const sliderRef = useRef(null);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [fallbackLoading, setFallbackLoading] = useState(false);
  useEffect(() => {
    fetchMaterials();
  }, []);
  const fetchMaterials = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${BASE_URL}/api/materials/staging`);
      const backendItems = Array.isArray(res.data) ? res.data : [];
      setMaterials(backendItems);

      // Didn't get enough items from backend -> fill the rest from Unsplash
      if (backendItems.length < MIN_ITEMS_BEFORE_FALLBACK) {
        setFallbackLoading(true);
        try {
          const needed = MIN_ITEMS_BEFORE_FALLBACK - backendItems.length;
          const stockItems = await fetchUnsplashImages('luxury interior design', needed);
          setMaterials([...backendItems, ...stockItems]);
        } catch (fallbackErr) {
          console.warn('Unsplash fallback failed:', fallbackErr.message);
          // keep whatever items we got from the backend, don't show an error
        } finally {
          setFallbackLoading(false);
        }
      }
    } catch (err) {
      console.error('Staging fetch error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  const availableCategories = ['ALL', ...new Set(materials.map(m => (m.subCategory || '').toUpperCase().trim()).filter(Boolean))];
  const filtered = activeCategory === 'ALL' ? materials : materials.filter(m => (m.subCategory || '').toUpperCase().trim() === activeCategory);
  const slideLeft = () => {
    if (sliderRef.current) sliderRef.current.scrollLeft -= 320;
  };
  const slideRight = () => {
    if (sliderRef.current) sliderRef.current.scrollLeft += 320;
  };
  return <section className="py-20 bg-babyblossom select-none">
      <div className="max-w-[1440px] mx-auto px-6 md:px-16">

        
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
          <div>
            <span className="text-creamypeach font-bold text-[10px] uppercase tracking-[0.3em] block mb-2">
              Interior Finishes
            </span>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter leading-none">
              <span className="font-light italic text-creamypeach">Home Staging,  Real Finishes</span>
            </h2>
            <p className="text-[11px] text-babyblossom0 font-bold uppercase tracking-wider mt-2.5">
              Explore premium structures and interior finishes
            </p>
          </div>

          
          <div className="flex gap-2 self-end lg:self-auto">
            <button onClick={slideLeft} aria-label="Scroll left" className="h-12 w-12 rounded-xl bg-obsidianplum border border-obsidianplum flex items-center justify-center text-white hover:bg-creamypeach hover:border-obsidianplum transition-all active:scale-95 shadow-md cursor-pointer">
              <ChevronLeft size={20} />
            </button>
            <button onClick={slideRight} aria-label="Scroll right" className="h-12 w-12 rounded-xl bg-obsidianplum border border-obsidianplum flex items-center justify-center text-white hover:bg-creamypeach hover:border-obsidianplum transition-all active:scale-95 shadow-md cursor-pointer">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        
        {!loading && materials.length > 0 && <div className="flex flex-wrap gap-2 mb-8 bg-onionwhite border border-onionwhite p-1.5 rounded-2xl w-fit">
            {availableCategories.map(cat => <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${activeCategory === cat ? 'bg-creamypeach text-white shadow-md' : 'text-greycarmine hover:text-obsidianplum hover:bg-onionwhite'}`}>
                {cat === 'ALL' ? 'All' : cat}
              </button>)}
          </div>}

        
        {loading && <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="animate-spin text-creamypeach" size={36} />
            <p className="text-babyblossom0 text-xs font-bold uppercase tracking-wider">Loading Staging Items...</p>
          </div>}

        
        {error && !loading && <div className="flex flex-col items-center justify-center py-24 gap-3">
            <ImageIcon size={40} className="text-obsidianplum" />
            <p className="text-greycarmine text-sm">Data load nahi ho saka.</p>
            <button onClick={fetchMaterials} className="mt-2 px-5 py-2 bg-creamypeach text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-creamypeach transition-colors cursor-pointer">
              Retry
            </button>
          </div>}

        
        {!loading && !error && filtered.length === 0 && !fallbackLoading && <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Layers size={40} className="text-obsidianplum" />
            <p className="text-greycarmine text-sm">No items found in this category.</p>
          </div>}

        
        {!loading && !error && filtered.length > 0 && <div className="relative">
            <div ref={sliderRef} className="flex gap-6 overflow-x-auto scroll-smooth no-scrollbar py-4 px-2" style={{
          scrollSnapType: 'x mandatory'
        }}>
              {filtered.map((item, idx) => {
            const coverImage = getImageUrl(item);
            return <div key={item._id || idx} onClick={() => navigate(`/all-materials?category=${encodeURIComponent(item.subCategory || activeCategory)}`)} className="min-w-[280px] md:min-w-[300px] group bg-onionwhite border border-onionwhite rounded-2xl overflow-hidden hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 hover:border-creamypeach-dark/40 snap-start cursor-pointer flex-shrink-0">
                    
                    <div className="relative h-52 bg-onionwhite overflow-hidden border-b border-onionwhite">
                      {coverImage ? <img src={coverImage} alt={item.title || 'Material'} className="w-full h-full object-cover  group-hover:scale-102 transition-all duration-500" onError={e => {
                  e.target.style.display = 'none';
                  if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                }} /> : null}

                      
                      <div className="w-full h-full flex items-center justify-center bg-onionwhite" style={{
                  display: coverImage ? 'none' : 'flex'
                }}>
                        <div className="flex flex-col items-center gap-2">
                          <ImageIcon size={36} className="text-obsidianplum" />
                          <span className="text-greycarmine text-xs">No image yet</span>
                        </div>
                      </div>

                      
                      {item.subCategory && <span className="absolute top-3 left-3 bg-onionwhite/90 backdrop-blur-sm text-creamypeach text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-md border border-onionwhite shadow-sm">
                          {item.subCategory.replace(/_/g, ' ')}
                        </span>}

                      {item.isFeatured && <span className="absolute top-3 right-3 bg-creamypeach text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-md shadow-sm flex items-center gap-1">
                          <Sparkles size={9} /> Featured
                        </span>}
                    </div>

                    
                    <div className="p-5 bg-onionwhite">
                      <h4 className="text-[13px] font-bold uppercase tracking-wide text-obsidianplum group-hover:text-creamypeach transition-colors duration-300 leading-snug line-clamp-1 mb-1">
                        {item.title || 'Untitled Finish'}
                      </h4>

                      {item.look && <p className="text-[10px] text-babyblossom0 font-bold uppercase tracking-wider mb-3">
                          {item.look}
                        </p>}

                      {item.description && <p className="text-[11px] text-greycarmine line-clamp-2 leading-relaxed mb-4">
                          {item.description}
                        </p>}

                      
                      <div className="flex items-center justify-between pt-4 border-t border-onionwhite">
                        <span className="text-[9px] font-bold text-babyblossom0 uppercase tracking-widest">
                          Interior Finish
                        </span>
                        <span className="text-[9px] font-bold text-creamypeach tracking-widest opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap flex items-center gap-1">
                          VIEW <ArrowRight size={9} />
                        </span>
                      </div>
                    </div>
                  </div>;
          })}
            </div>

            
            <div className="absolute top-0 left-0 h-full w-12" />
            <div className="absolute top-0 right-0 h-full w-12" />
          </div>}

        
        {fallbackLoading && <div className="flex justify-center pb-4">
            <div className="flex items-center gap-2 text-greycarmine text-xs font-bold uppercase tracking-wider">
              <Loader2 size={14} className="animate-spin text-creamypeach" />
              <span>Fetching more inspiration...</span>
            </div>
          </div>}

      </div>

      <style dangerouslySetInnerHTML={{
      __html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .line-clamp-1 { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      `
    }} />
    </section>;
};
export default PaletteStaging;