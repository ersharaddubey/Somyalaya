import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { m, AnimatePresence } from 'framer-motion';
import withMotion from '../../../components/common/withMotion';
import { ArrowRight, X, MapPin, User } from 'lucide-react';
import { fetchUnsplashImages } from '../../../services/unsplashService';
import LeadGeneration from '../../../components/common/LeadGenerationLazy';
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const SLUG_CONFIG = {
  'living-room': {
    title: 'Monolithic Living',
    category: 'Living Room',
    query: 'modern living room interior design'
  },
  'modular-kitchen': {
    title: 'Culinary Theatres',
    category: 'Kitchen',
    query: 'modern modular kitchen interior'
  },
  'master-bedroom': {
    title: 'Somatic Suites',
    category: 'Bedroom',
    query: 'luxury master bedroom interior design'
  },
  'bathroom': {
    title: 'Bath & Wellness',
    category: 'Bathroom',
    query: 'luxury bathroom interior design'
  },
  'dining-room': {
    title: 'Dining Atmospheres',
    category: 'Dining',
    query: 'elegant dining room interior'
  },
  'home-office': {
    title: 'Focus Studios',
    category: 'Office',
    query: 'home office interior design'
  }
};
const Shimmer = ({
  className
}) => <div className={`bg-surface-soft    bg-[length:200%_100%] animate-[shimmer_1.4s_infinite] ${className}`} />;
function CuratedDesigns() {
  const {
    slug
  } = useParams();
  const config = SLUG_CONFIG[slug] || {
    title: 'Curated Designs',
    category: null,
    query: 'luxury interior architecture'
  };
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteSource, setQuoteSource] = useState('');
  const openQuote = titleText => {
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
          fallback = unsplashData.slice(0, remaining).map(i => ({
            ...i,
            isDesignerData: false
          }));
        }
        setItems([...designerItems, ...fallback]);
      } catch (err) {
        console.error('Curated designs fetch error:', err);
        try {
          const unsplashData = await fetchUnsplashImages(config.query, 9);
          setItems(unsplashData.map(i => ({
            ...i,
            isDesignerData: false
          })));
        } catch {
          setItems([]);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);
  return <>
      <div className="min-h-screen mt-5 bg-bg text-ink">
        
        {}
        <header className="px-6 md:px-20 pt-20 pb-10 border-b border-line bg-canvas/95 text-ink sticky top-20 z-40 backdrop-blur-md">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.3em] mb-2 text-brand">
                Inspiration / {config.title}
              </p>
              <h1 className="text-4xl md:text-6xl font-light uppercase leading-[0.9]">
                {config.title.split(' ')[0]}{' '}
                <span className="italic">{config.title.split(' ').slice(1).join(' ')}</span>
              </h1>
              <p className="text-sm mt-4 max-w-md font-light text-ink-soft">
                Real work from our design partners, curated for this space — explore the full blueprint to get pricing and timelines.
              </p>
            </div>
            <button onClick={() => openQuote(config.title)} className="sy-button-primary flex items-center gap-2 px-6 py-3 text-[10px] font-bold uppercase tracking-[0.2em] transition-all shrink-0">
              Examine Blueprint <ArrowRight size={13} />
            </button>
          </div>
        </header>

        {}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-6 px-6 md:px-16 py-10 pb-20 max-md:grid-cols-1">
          {loading ? Array.from({
          length: 6
        }).map((_, i) => <div key={i} className="rounded-3xl border overflow-hidden">
              <Shimmer className="h-[260px] w-full" />
              <div className="p-6 flex flex-col gap-2.5">
                <Shimmer className="h-3 rounded-full w-2/5" />
                <Shimmer className="h-[18px] rounded-full w-3/4" />
                <Shimmer className="h-3 rounded-full w-[90%]" />
              </div>
            </div>) : items.map((item, idx) => <div key={item.id || idx} onClick={() => setSelected(item)} className="bg-surface text-ink rounded-3xl overflow-hidden border border-line shadow-sm cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg hover:border-brand group">
              <div className="relative overflow-hidden h-[260px] bg-surface">
                {item.image ? <img loading="lazy" decoding="async" src={item.image} alt={item.title} className="w-full h-full object-cover block transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105" /> : <div className="w-full h-full flex items-center justify-center text-sm font-light">No Image</div>}
                <span className="absolute top-4 left-4  rounded-full px-3 py-1.5 text-[9px] font-bold tracking-[0.15em] uppercase">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                {item.isDesignerData && <span className="absolute top-4 right-4 rounded-full px-2.5 py-1 text-[8px] font-bold tracking-[0.15em] uppercase">
                    By {item.designerName?.split(' ')[0] || 'Designer'}
                  </span>}
              </div>
              <div className="px-6 pt-5 pb-6">
                <p className="text-[9px] font-bold tracking-[0.25em] uppercase mb-2 text-brand">{item.subCategory}</p>
                <h3 className="text-[22px] font-light leading-[1.15] uppercase mb-2">{item.title}</h3>
                <p className="text-xs font-light leading-[1.6] mb-4 line-clamp-2 text-ink-soft">{item.description}</p>
                {item.isDesignerData && <div className="flex items-center gap-3 text-[10px] pt-3 border-t">
                    {item.designerName && <span className="flex items-center gap-1"><User size={11} /> {item.designerName}</span>}
                    {item.designerCity && <span className="flex items-center gap-1"><MapPin size={11} /> {item.designerCity}</span>}
                  </div>}
              </div>
            </div>)}

          {!loading && items.length === 0 && <div className="col-span-full text-center py-24">
              <p className="text-sm font-medium">No curated designs found for this space yet.</p>
            </div>}
        </div>

        {}
        <AnimatePresence>
          {selected && <m.div initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} className="fixed inset-0 bg-ink/60 z-50 flex items-center justify-center p-4 " onClick={() => setSelected(null)}>
              <m.div initial={{
            scale: 0.95,
            opacity: 0
          }} animate={{
            scale: 1,
            opacity: 1
          }} exit={{
            scale: 0.95,
            opacity: 0
          }} className="bg-surface text-ink border border-line max-w-5xl w-full rounded-3xl relative flex flex-col md:flex-row overflow-hidden max-h-[85vh] shadow-2xl" onClick={e => e.stopPropagation()}>
                <button onClick={() => setSelected(null)} className="absolute top-4 right-4 z-10 p-2.5 bg-surface rounded-full transition-all">
                  <X size={18} />
                </button>

                <div className="w-full md:w-1/2 h-[280px] md:h-auto bg-surface relative">
                  {selected.image ? <img loading="lazy" decoding="async" src={selected.image} alt={selected.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-sm">No Image Available</div>}
                </div>

                <div className="w-full md:w-1/2 p-8 md:p-12 overflow-y-auto flex flex-col justify-center bg-surface text-ink">
                  <p className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">// {selected.subCategory}</p>
                  <h2 className="text-2xl md:text-4xl uppercase mb-4 font-serif font-light tracking-tight leading-tight">{selected.title}</h2>
                  <p className="text-sm font-light leading-relaxed mb-8">{selected.description}</p>

                  {selected.isDesignerData && <div className="space-y-3 text-xs mb-8 border-t pt-6 font-mono">
                      {selected.designerName && <div className="flex justify-between items-center">
                          <span className="">// DESIGNER</span>
                          <span className="font-bold uppercase tracking-wider">{selected.designerName}</span>
                        </div>}
                      {selected.designerCity && <div className="flex justify-between items-center">
                          <span className="">// LOCATION</span>
                          <span className="font-bold uppercase tracking-wider">{selected.designerCity}</span>
                        </div>}
                    </div>}

                  <button onClick={() => {
                const itemTitle = selected.title;
                setSelected(null);
                openQuote(itemTitle);
              }} className="w-full sy-button-primary text-center py-4 uppercase font-mono font-bold text-xs tracking-[0.2em] transition-all duration-300">
                    Get Free Quote
                  </button>
                </div>
              </m.div>
            </m.div>}
        </AnimatePresence>
      </div>

      {}
      <LeadGeneration isOpen={showQuoteModal} onClose={() => setShowQuoteModal(false)} source={quoteSource} />
    </>;
}


export default withMotion(CuratedDesigns);
