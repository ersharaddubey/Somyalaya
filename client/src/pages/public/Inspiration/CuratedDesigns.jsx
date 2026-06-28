import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X, MapPin, User } from 'lucide-react';
import { fetchUnsplashImages } from '../../../services/unsplashService';

// असली कॉमन फॉर्म मॉडल
import LeadGeneration from '../../../components/common/LeadGeneration';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const SLUG_CONFIG = {
  'living-room': { title: 'Monolithic Living', category: 'Living Room', query: 'modern living room interior design' },
  'modular-kitchen': { title: 'Culinary Theatres', category: 'Kitchen', query: 'modern modular kitchen interior' },
  'master-bedroom': { title: 'Somatic Suites', category: 'Bedroom', query: 'luxury master bedroom interior design' },
  'bathroom': { title: 'Bath & Wellness', category: 'Bathroom', query: 'luxury bathroom interior design' },
  'dining-room': { title: 'Dining Atmospheres', category: 'Dining', query: 'elegant dining room interior' },
  'home-office': { title: 'Focus Studios', category: 'Office', query: 'home office interior design' }
};

const Shimmer = ({ className }) => (
  <div className={`bg-gradient-to-r from-[#ede9e3] via-[#e5e0d8] to-[#ede9e3] bg-[length:200%_100%] animate-[shimmer_1.4s_infinite] ${className}`} />
);

export default function CuratedDesigns() {
  const { slug } = useParams();
  const config = SLUG_CONFIG[slug] || { title: 'Curated Designs', category: null, query: 'luxury interior architecture' };
  
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  
  // LeadGeneration स्टेट्स
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteSource, setQuoteSource] = useState('');

  const openQuote = (titleText) => {
    setQuoteSource(`Curated Showcase: ${titleText} (${config.title})`);
    setShowQuoteModal(true);
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const url = config.category ? `${API_BASE}/api/public/portfolio?category=${encodeURIComponent(config.category)}` : `${API_BASE}/api/public/portfolio`;
        const res = await fetch(url);
        const data = await res.json();
        const designerItems = Array.isArray(data) ? data.map(item => ({
          id: item._id,
          image: item.galleryUrls?.[0] || null,
          title: item.title || 'Untitled Project',
          description: item.description || 'A curated interior design solution crafted by our design partner.',
          subCategory: item.subCategory || config.category || 'Interior Design',
          designerName: item.designerName,
          designerCity: item.designerCity,
          isDesignerData: true
        })) : [];
        const remaining = Math.max(0, 9 - designerItems.length);
        let fallback = [];
        if (remaining > 0) {
          const unsplashData = await fetchUnsplashImages(config.query, remaining + 2);
          fallback = unsplashData.slice(0, remaining).map(i => ({ ...i, isDesignerData: false }));
        }
        setItems([...designerItems, ...fallback]);
      } catch (err) {
        console.error('Curated designs fetch error:', err);
        try {
          const unsplashData = await fetchUnsplashImages(config.query, 9);
          setItems(unsplashData.map(i => ({ ...i, isDesignerData: false })));
        } catch {
          setItems([]);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  return (
    <>
      <div className="bg-babyblossom min-h-screen text-obsidianplum mt-5">
        
        {/* Header */}
        <header className="px-6 md:px-20 pt-20 pb-10 border-b border-onionwhite sticky top-0 bg-babyblossom/90 backdrop-blur-md z-40">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-creamypeach-dark mb-2">
                Inspiration / {config.title}
              </p>
              <h1 className="text-4xl md:text-6xl font-light uppercase leading-[0.9]">
                {config.title.split(' ')[0]}{' '}
                <span className="italic text-creamypeach-dark">{config.title.split(' ').slice(1).join(' ')}</span>
              </h1>
              <p className="text-sm text-greycarmine mt-4 max-w-md font-light">
                Real work from our design partners, curated for this space — explore the full blueprint to get pricing and timelines.
              </p>
            </div>
            <button 
              onClick={() => openQuote(config.title)}
              className="flex items-center gap-2 px-6 py-3 bg-creamypeach-dark text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded-full hover:bg-obsidianplum transition-all shrink-0"
            >
              Examine Blueprint <ArrowRight size={13} />
            </button>
          </div>
        </header>

        {/* Grid Area */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-6 px-6 md:px-16 py-10 pb-20 max-md:grid-cols-1">
          {loading ? Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-babyblossom rounded-3xl border border-onionwhite overflow-hidden">
              <Shimmer className="h-[260px] w-full" />
              <div className="p-6 flex flex-col gap-2.5">
                <Shimmer className="h-3 rounded-full w-2/5" />
                <Shimmer className="h-[18px] rounded-full w-3/4" />
                <Shimmer className="h-3 rounded-full w-[90%]" />
              </div>
            </div>
          )) : items.map((item, idx) => (
            <div key={item.id || idx} onClick={() => setSelected(item)} className="bg-babyblossom rounded-3xl overflow-hidden border border-onionwhite cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_64px_rgba(26,23,20,0.12)] group">
              <div className="relative overflow-hidden h-[260px] bg-onionwhite">
                {item.image ? <img src={item.image} alt={item.title} className="w-full h-full object-cover block transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105" /> : <div className="w-full h-full flex items-center justify-center text-greycarmine text-sm font-light">No Image</div>}
                <span className="absolute top-4 left-4 bg-babyblossom/90 backdrop-blur-md rounded-full px-3 py-1.5 text-[9px] font-bold tracking-[0.15em] uppercase text-obsidianplum">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                {item.isDesignerData && <span className="absolute top-4 right-4 bg-creamypeach-dark text-white rounded-full px-2.5 py-1 text-[8px] font-bold tracking-[0.15em] uppercase">
                    By {item.designerName?.split(' ')[0] || 'Designer'}
                  </span>}
              </div>
              <div className="px-6 pt-5 pb-6">
                <p className="text-[9px] font-bold tracking-[0.25em] uppercase text-creamypeach-dark mb-2">{item.subCategory}</p>
                <h3 className="text-[22px] font-light text-obsidianplum leading-[1.15] uppercase mb-2">{item.title}</h3>
                <p className="text-xs text-greycarmine font-light leading-[1.6] mb-4 line-clamp-2">{item.description}</p>
                {item.isDesignerData && <div className="flex items-center gap-3 text-[10px] text-greycarmine pt-3 border-t border-onionwhite">
                    {item.designerName && <span className="flex items-center gap-1"><User size={11} /> {item.designerName}</span>}
                    {item.designerCity && <span className="flex items-center gap-1"><MapPin size={11} /> {item.designerCity}</span>}
                  </div>}
              </div>
            </div>
          ))}

          {!loading && items.length === 0 && (
            <div className="col-span-full text-center py-24 text-greycarmine">
              <p className="text-sm font-medium">No curated designs found for this space yet.</p>
            </div>
          )}
        </div>

        {/* Dynamic Image Details Cards Modal */}
        <AnimatePresence>
          {selected && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 backdrop-blur-sm" 
              onClick={() => setSelected(null)}
            >
              <motion.div 
                initial={{ scale: 0.95, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }} 
                exit={{ scale: 0.95, opacity: 0 }} 
                className="bg-[#121620]/95 border border-white/10 max-w-5xl w-full rounded-3xl relative flex flex-col md:flex-row overflow-hidden max-h-[85vh] shadow-[0_32px_64px_rgba(0,0,0,0.5)]" 
                onClick={e => e.stopPropagation()}
              >
                <button onClick={() => setSelected(null)} className="absolute top-4 right-4 z-10 p-2.5 bg-black/40 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all">
                  <X size={18} />
                </button>

                <div className="w-full md:w-1/2 h-[280px] md:h-auto bg-zinc-900 relative">
                  {selected.image ? <img src={selected.image} alt={selected.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-zinc-500 text-sm">No Image Available</div>}
                </div>

                <div className="w-full md:w-1/2 p-8 md:p-12 overflow-y-auto flex flex-col justify-center text-white">
                  <p className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-amber-200 mb-3">// {selected.subCategory}</p>
                  <h2 className="text-2xl md:text-4xl uppercase mb-4 font-serif font-light tracking-tight leading-tight text-neutral-100">{selected.title}</h2>
                  <p className="text-sm text-neutral-400 font-light leading-relaxed mb-8">{selected.description}</p>

                  {selected.isDesignerData && (
                    <div className="space-y-3 text-xs mb-8 border-t border-white/10 pt-6 font-mono text-neutral-400">
                      {selected.designerName && (
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500">// DESIGNER</span>
                          <span className="font-bold text-neutral-200 uppercase tracking-wider">{selected.designerName}</span>
                        </div>
                      )}
                      {selected.designerCity && (
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-500">// LOCATION</span>
                          <span className="font-bold text-neutral-200 uppercase tracking-wider">{selected.designerCity}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <button 
                    onClick={() => {
                      const itemTitle = selected.title;
                      setSelected(null); 
                      openQuote(itemTitle); 
                    }} 
                    className="w-full text-center py-4 bg-white text-black uppercase font-mono font-bold text-xs tracking-[0.2em] hover:bg-amber-200 hover:text-black transition-all duration-300 rounded-full"
                  >
                    Get Free Quote
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* केवल असली LeadGeneration कॉम्पोनेंट यहाँ रहेगा (नकली डिज़ाइन हटा दिया गया है) */}
      <LeadGeneration 
        isOpen={showQuoteModal} 
        onClose={() => setShowQuoteModal(false)} 
        source={quoteSource} 
      />
    </>
  );
}