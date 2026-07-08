import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { Layers, Grid, Loader2, X, ChevronDown } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { fetchUnsplashImages } from '../../../services/unsplashService';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const API = {
  getAll: () => axios.get(`${BASE_URL}/api/materials/staging`)
};
const SUB_CATEGORIES = ['MODULAR KITCHEN', 'MASTER BEDROOM', 'LIVING ROOM', 'BATHROOM', 'DINING ROOM', 'GUEST BEDROOM', 'KIDS BEDROOM', 'WARDROBE', 'CROCKERY UNITS', 'HOME BAR', 'KITCHEN SINKS', 'SPACE SAVING', 'HOME OFFICE', 'FOYER', 'WALL DECOR', 'WALL PAINT', 'WALLPAPER', 'FLOORING', 'TILES', 'FALSE CEILING', 'TV UNIT', 'POOJA ROOM', 'STUDY ROOM', 'WINDOW', 'DOOR', 'STAIRCASE', 'BALCONY'];
const CHUNK_SIZE = 8;
const getImageUrl = item => {
  if (!item?.image) return 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=800&auto=format&fit=crop';
  if (item.image.startsWith('http://') || item.image.startsWith('https://')) return item.image;
  return `${BASE_URL}${item.image.startsWith('/') ? item.image : '/' + item.image}`;
};
const PaletteStagingView = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'ALL';
  const [materials, setMaterials] = useState([]);
  const [filteredMaterials, setFilteredMaterials] = useState([]);
  const [activeSubCategory, setActiveSubCategory] = useState(initialCategory);
  const [visibleCount, setVisibleCount] = useState(CHUNK_SIZE);
  const [loading, setLoading] = useState(true);
  const [fallbackLoading, setFallbackLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const res = await API.getAll();
      const data = Array.isArray(res.data) ? res.data : [];
      setMaterials(data);
    } catch (err) {
      console.error('Backend unreachable:', err);
      setMaterials([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchMaterials();
  }, []);
  const handleCategoryChange = useCallback(async cat => {
    setActiveSubCategory(cat);
    setVisibleCount(CHUNK_SIZE);
    setSearchParams(cat === 'ALL' ? {} : {
      category: cat
    });
    if (cat === 'ALL') {
      const needed = Math.max(0, CHUNK_SIZE - materials.length);
      if (needed > 0) {
        setFallbackLoading(true);
        try {
          const stockData = await fetchUnsplashImages('luxury interior design', needed);
          setFilteredMaterials([...materials, ...stockData]);
        } catch (err) {
          console.error('Unsplash fallback failed:', err);
          setFilteredMaterials(materials);
        } finally {
          setFallbackLoading(false);
        }
      } else {
        setFilteredMaterials(materials);
      }
      return;
    }
    const targetCat = cat.toUpperCase().trim();
    const localMatches = materials.filter(m => (m.subCategory || '').toUpperCase().trim() === targetCat);
    const needed = Math.max(0, CHUNK_SIZE - localMatches.length);
    if (needed > 0) {
      setFallbackLoading(true);
      try {
        const stockData = await fetchUnsplashImages(cat, needed);
        setFilteredMaterials([...localMatches, ...stockData]);
      } catch (err) {
        console.error('Unsplash fallback failed:', err);
        setFilteredMaterials(localMatches);
      } finally {
        setFallbackLoading(false);
      }
    } else {
      setFilteredMaterials(localMatches);
    }
  }, [materials, setSearchParams]);
  useEffect(() => {
    if (!loading) {
      handleCategoryChange(activeSubCategory);
    }
  }, [materials, loading]);
  const handleLoadMore = async () => {
    const newVisible = visibleCount + CHUNK_SIZE;
    if (newVisible <= filteredMaterials.length) {
      setVisibleCount(newVisible);
      return;
    }
    setFallbackLoading(true);
    try {
      const needed = newVisible - filteredMaterials.length;
      const queryText = activeSubCategory === 'ALL' ? 'luxury interior design' : activeSubCategory;
      const moreStock = await fetchUnsplashImages(queryText, needed);
      setFilteredMaterials(prev => [...prev, ...moreStock]);
    } catch (err) {
      console.error('Load more Unsplash fetch failed:', err);
    } finally {
      setFallbackLoading(false);
    }
    setVisibleCount(newVisible);
  };
  const displayedMaterials = filteredMaterials.slice(0, visibleCount);
  const totalCount = filteredMaterials.length;
  const remaining = Math.max(0, totalCount - visibleCount);
  const hasMore = remaining > 0 || visibleCount >= totalCount;
  return <div className="min-h-screen bg-obsidianplum text-greycarmine antialiased select-none">
      
      
      <header className="z-40 bg-obsidianplum/80 backdrop-blur-md border-b border-obsidianplum px-8 py-5 mt-24">
        <div className="max-w-[1600px] mx-auto">
          <h1 className="text-xl font-bold uppercase tracking-wide text-greycarmine">Our Collection</h1>
          <p className="text-[10px] font-bold text-creamypeach uppercase tracking-wider mt-0.5">
            {activeSubCategory === 'ALL' ? 'All Materials' : activeSubCategory}
            {' '}— <span className="text-greycarmine">{totalCount} items</span>
          </p>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-8 py-8 flex flex-col xl:flex-row gap-8">
        <div className="xl:w-72 flex-shrink-0">
          <div className="xl:sticky xl:top-28 space-y-1.5 bg-obsidianplum p-4 rounded-2xl border border-onionwhite/70 max-h-[calc(100vh-10rem)] overflow-y-auto no-scrollbar">
            <div className="px-3 py-2 text-[10px] font-black tracking-[0.2em] text-greycarmine uppercase">Collections</div>

            <button onClick={() => handleCategoryChange('ALL')} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${activeSubCategory === 'ALL' ? 'bg-obsidianplum text-creamypeach border border-onionwhite/40 shadow-lg' : 'text-greycarmine hover:text-greycarmine hover:bg-greycarmine/30'}`}>
              <div className="flex items-center gap-2.5">
                <Grid size={14} className="text-creamypeach" />
                <span>All Materials</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${activeSubCategory === 'ALL' ? 'bg-greycarmine text-creamypeach' : 'bg-obsidianplum text-greycarmine'}`}>
                {materials.length}
              </span>
            </button>

            <div className="h-px bg-greycarmine/60 my-2" />

            {SUB_CATEGORIES.map(cat => {
            const adminCount = materials.filter(m => (m.subCategory || '').toUpperCase().trim() === cat.toUpperCase().trim()).length;
            const displayCount = adminCount > 0 ? adminCount : activeSubCategory === cat ? filteredMaterials.length : 8;
            return <button key={cat} onClick={() => handleCategoryChange(cat)} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all ${activeSubCategory === cat ? 'bg-obsidianplum text-creamypeach border border-onionwhite/40 shadow-lg' : 'text-greycarmine hover:text-greycarmine hover:bg-greycarmine/20'}`}>
                  <span className="truncate pr-2">{cat}</span>
                  <span className={`text-[9px] px-2 py-0.5 rounded-md font-black ${activeSubCategory === cat ? 'bg-greycarmine text-creamypeach' : 'bg-obsidianplum text-greycarmine'}`}>
                    {displayCount}
                  </span>
                </button>;
          })}
          </div>
        </div>

        
        <div className="flex-1">
          {loading ? <div className="flex flex-col items-center justify-center py-32 text-greycarmine gap-3">
              <Loader2 className="animate-spin text-creamypeach" size={32} />
              <p className="text-xs font-bold uppercase tracking-wider">Loading collection...</p>
            </div> : filteredMaterials.length === 0 && !fallbackLoading ? <div className="text-center py-32 bg-obsidianplum rounded-2xl border border-dashed border-onionwhite">
              <Layers className="mx-auto text-greycarmine mb-3" size={40} />
              <p className="text-xs text-greycarmine uppercase tracking-wide">No items found in this category.</p>
            </div> : <div className="space-y-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {displayedMaterials.map((mat, idx) => <div key={mat._id || `item-${idx}`} onClick={() => setSelectedItem(mat)} className="group bg-obsidianplum rounded-2xl overflow-hidden border border-onionwhite/70 hover:shadow-[0_15px_30px_-10px_rgba(0,0,0,0.8)] hover:-translate-y-1 transition-all duration-300 cursor-pointer">
                    <div className="aspect-square bg-onionwhite overflow-hidden border-b border-onionwhite/40">
                      <img src={getImageUrl(mat)} alt={mat.title} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-102 transition-all duration-500" onError={e => {
                  e.target.src = 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=800';
                }} />
                    </div>
                    <div className="p-4 bg-obsidianplum">
                      <span className="text-[9px] font-bold text-creamypeach uppercase block mb-1 tracking-widest">
                        {mat.subCategory || activeSubCategory}
                      </span>
                      <h3 className="font-bold text-xs text-greycarmine group-hover:text-creamypeach transition-colors line-clamp-2 uppercase tracking-wide leading-snug">
                        {mat.title}
                      </h3>
                    </div>
                  </div>)}

                
                {fallbackLoading && Array.from({
              length: 4
            }).map((_, i) => <div key={`skel-${i}`} className="bg-obsidianplum rounded-2xl overflow-hidden border border-onionwhite/70 animate-pulse">
                    <div className="aspect-square bg-obsidianplum" />
                    <div className="p-4 space-y-2">
                      <div className="h-2 bg-greycarmine rounded w-1/2" />
                      <div className="h-3 bg-greycarmine rounded w-3/4" />
                    </div>
                  </div>)}
              </div>

              
              {hasMore && !fallbackLoading && <div className="flex justify-center pb-10">
                  <button onClick={handleLoadMore} className="flex items-center gap-2 bg-obsidianplum border border-onionwhite text-greycarmine px-8 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-creamypeach hover:text-white hover:border-obsidianplum transition-all active:scale-95 shadow-md">
                    {remaining > 0 ? `Load More (${remaining} left)` : `Load More`}
                    <ChevronDown size={12} />
                  </button>
                </div>}

              {fallbackLoading && <div className="flex justify-center pb-10">
                  <div className="flex items-center gap-2 text-greycarmine text-xs font-bold uppercase tracking-wider">
                    <Loader2 size={14} className="animate-spin text-creamypeach" />
                    <span>Fetching...</span>
                  </div>
                </div>}
            </div>}
        </div>
      </main>

      
      {selectedItem && <div className="fixed inset-0 bg-onionwhite/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedItem(null)}>
          <div className="bg-obsidianplum border border-onionwhite rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            <div className="md:w-1/2 aspect-square bg-onionwhite">
              <img src={getImageUrl(selectedItem)} alt={selectedItem.title} className="w-full h-full object-cover opacity-90" />
            </div>
            <div className="p-6 md:w-1/2 flex flex-col relative bg-obsidianplum">
              <button onClick={() => setSelectedItem(null)} className="absolute top-4 right-4 text-greycarmine hover:text-greycarmine">
                <X size={18} />
              </button>
              <span className="text-[9px] font-bold text-creamypeach tracking-widest uppercase mt-6 block">
                {selectedItem.subCategory || activeSubCategory}
              </span>
              <h2 className="text-lg font-bold mt-1 text-greycarmine uppercase tracking-wide leading-snug">{selectedItem.title}</h2>
              {selectedItem.look && <span className="text-[10px] text-greycarmine font-bold uppercase mt-1 tracking-wider">{selectedItem.look}</span>}
              <p className="text-xs text-greycarmine mt-4 leading-relaxed font-medium">
                {selectedItem.description || 'No detailed specifications logged for this material variant.'}
              </p>
              <button onClick={() => setSelectedItem(null)} className="mt-8 md:mt-auto px-5 py-2.5 bg-obsidianplum border border-onionwhite text-greycarmine rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-creamypeach hover:text-white hover:border-obsidianplum transition-colors">
                Close View
              </button>
            </div>
          </div>
        </div>}
    </div>;
};
export default PaletteStagingView;
