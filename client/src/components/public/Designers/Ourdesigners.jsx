import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ArrowUpRight, SlidersHorizontal, X, Sparkles, Target, Layers, ChevronDown } from 'lucide-react';
import VerifiedBadge from '../../common/VerifiedBadge';
import { optimizeImage } from '../../../utils/media';
import SEO from '../../common/SEO';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const PAGE_SIZE = 12;

const SERVICES_LIST = ['Full Turnkey Interiors', '3D Visualization & Rendering', 'Space Planning', 'Luxury Residential Design', 'Modular Kitchen & Wardrobe', 'Lighting Design', 'Bathroom & Vanity Design', 'Commercial Interiors', 'Project Management', 'Sustainable Design'];
const STYLES_LIST = ["Minimalist Modern", "Contemporary Luxury", "Scandinavian Japandi", "Industrial Chic", "Bohemian Eclectic"];
const SPECIALIZATIONS_LIST = ["Luxury Residential", "High-end Villas", "Commercial Offices", "Hospitality"];

const parseServices = services => {
  if (!services) return [];
  if (Array.isArray(services)) return services.map(s => s.trim().toLowerCase()).filter(Boolean);
  return services.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
};

const filterBtn = (active) =>
  `w-full flex items-center justify-center px-4 py-2.5 rounded-full text-[11px] uppercase tracking-wider transition-all duration-200 border ${
    active
      ? 'bg-brand text-white border-brand shadow-sm'
      : 'bg-white text-ink border-line-strong hover:border-brand hover:text-brand hover:bg-brand-soft'
  }`;

export default function Ourdesigners() {
  const [designers, setDesigners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeService, setActiveService] = useState('');
  const [activeStyle, setActiveStyle] = useState('');
  const [activeSpecialization, setActiveSpecialization] = useState('');
  const [activeLocation, setActiveLocation] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_BASE}/api/public/designers`)
      .then(res => res.json())
      .then(data => {
        setDesigners(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const dynamicLocations = useMemo(() => {
    const locations = new Set();
    designers.forEach(d => {
      const cityLoc = d.city || d.location;
      if (cityLoc && typeof cityLoc === 'string') {
        const cleanLoc = cityLoc.trim().replace(/\b\w/g, c => c.toUpperCase());
        if (cleanLoc) locations.add(cleanLoc);
      }
    });
    return Array.from(locations).sort();
  }, [designers]);

  const filteredDesigners = useMemo(() => {
    return designers.filter(d => {
      const serviceMatch = !activeService || (Array.isArray(d.portfolio) && d.portfolio.some(item => {
        const itemServices = parseServices(item.services);
        return itemServices.includes(activeService.toLowerCase().trim());
      }));

      const styleMatch = !activeStyle || d.signatureStyle?.toLowerCase().trim() === activeStyle.toLowerCase().trim();

      const specLower = activeSpecialization.toLowerCase().trim();
      const specializationMatch = !activeSpecialization ||
        d.specialization?.toLowerCase().trim() === specLower ||
        d.category?.toLowerCase().trim() === specLower ||
        (Array.isArray(d.categories) && d.categories.some(cat => cat?.toLowerCase().trim() === specLower));

      const locLower = activeLocation.toLowerCase().trim();
      const locationMatch = !activeLocation ||
        d.city?.toLowerCase().trim() === locLower ||
        d.location?.toLowerCase().trim() === locLower;

      return serviceMatch && styleMatch && specializationMatch && locationMatch;
    });
  }, [designers, activeService, activeStyle, activeSpecialization, activeLocation]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeService, activeStyle, activeSpecialization, activeLocation]);

  const visibleDesigners = filteredDesigners.slice(0, visibleCount);
  const hasMore = visibleCount < filteredDesigners.length;

  return (
    <div className="min-h-screen antialiased font-sans px-4 md:px-12 pt-28 pb-12 bg-bg text-ink">
      <SEO
        title="Our Designers | Find Interior Designers | Somyalaya"
        description="Browse Somyalaya's directory of verified interior designers and architects. Filter by specialization, signature style, capabilities, and location to find your match."
        url="https://www.somyalaya.com/designers"
        breadcrumbs={[
          { name: 'Home', url: 'https://www.somyalaya.com/' },
          { name: 'Designers', url: 'https://www.somyalaya.com/designers' },
        ]}
        customSchema={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Our Designers",
          url: "https://www.somyalaya.com/designers",
        }}
      />
      <h1 className="sr-only">Our Designers | Somyalaya Designer Directory</h1>
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 items-start">

        {/* DESKTOP LEFT SIDEBAR */}
        <aside className="hidden md:block md:col-span-1 border border-line rounded-2xl p-5 bg-surface sticky top-28 max-h-[calc(100vh-16rem)] overflow-y-auto pr-1 space-y-6 shadow-sm">
          <div>
            <p className="text-[10px] uppercase tracking-widest mb-3 px-2 flex items-center gap-2 border-b border-line pb-1.5 text-muted">
              <Target size={12} className="text-brand" /> SPECIALIZATION
            </p>
            <div className="flex flex-col gap-2">
              {SPECIALIZATIONS_LIST.map(spec => (
                <button
                  key={spec}
                  onClick={() => setActiveSpecialization(prev => prev === spec ? '' : spec)}
                  className={filterBtn(activeSpecialization === spec)}
                >
                  <span className="text-center tracking-widest truncate">{spec}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-widest mb-3 px-2 flex items-center gap-2 border-b border-line pb-1.5 text-muted">
              <Sparkles size={12} className="text-accent" /> SIGNATURE STYLE
            </p>
            <div className="flex flex-col gap-2">
              {STYLES_LIST.map(style => (
                <button
                  key={style}
                  onClick={() => setActiveStyle(prev => prev === style ? '' : style)}
                  className={filterBtn(activeStyle === style)}
                >
                  <span className="text-center tracking-widest truncate">{style}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-widest mb-3 px-2 flex items-center gap-2 border-b border-line pb-1.5 text-muted">
              <Layers size={12} className="text-brand" /> CORE CAPABILITIES
            </p>
            <div className="flex flex-col gap-2">
              {SERVICES_LIST.map(service => (
                <button
                  key={service}
                  onClick={() => setActiveService(prev => prev === service ? '' : service)}
                  title={service}
                  className={filterBtn(activeService === service)}
                >
                  <span className="text-center tracking-widest truncate">{service}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-widest mb-3 px-2 flex items-center gap-2 border-b border-line pb-1.5 text-muted">
              <MapPin size={12} className="text-accent" /> LOCATION
            </p>
            <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
              {dynamicLocations.map(loc => (
                <button
                  key={loc}
                  onClick={() => setActiveLocation(prev => prev === loc ? '' : loc)}
                  className={filterBtn(activeLocation === loc)}
                >
                  <span className="text-center tracking-widest truncate">{loc}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* RIGHT MAIN LAYOUT GRID */}
        <div className="col-span-1 md:col-span-3 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
            <div>
              <h2 className="text-xl uppercase tracking-widest text-ink">
                {activeLocation ? `${activeLocation} NETWORK` : 'ALL DESIGNERS'}
              </h2>
              <p className="text-[10px] uppercase tracking-widest mt-1 text-muted">
                {filteredDesigners.length} Items Available
              </p>
            </div>
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex md:hidden items-center justify-center gap-2 sy-button-secondary px-5 py-3 text-xs"
            >
              <SlidersHorizontal size={14} /> Refine Directory
            </button>
          </div>

          {(activeSpecialization || activeStyle || activeService || activeLocation) && (
            <div className="flex flex-wrap items-center gap-2 bg-brand-soft border border-brand/20 rounded-xl p-2 px-3">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-brand">Refinements:</span>
              {activeSpecialization && (
                <span className="flex items-center gap-1 bg-surface border border-brand text-brand text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  {activeSpecialization}
                  <button onClick={() => setActiveSpecialization('')} className="ml-1" aria-label="Remove"><X size={10} /></button>
                </span>
              )}
              {activeLocation && (
                <span className="flex items-center gap-1 bg-surface border border-brand text-brand text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  {activeLocation}
                  <button onClick={() => setActiveLocation('')} className="ml-1" aria-label="Remove"><X size={10} /></button>
                </span>
              )}
              {activeStyle && (
                <span className="flex items-center gap-1 bg-surface border border-brand text-brand text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  {activeStyle}
                  <button onClick={() => setActiveStyle('')} className="ml-1" aria-label="Remove"><X size={10} /></button>
                </span>
              )}
              {activeService && (
                <span className="flex items-center gap-1 bg-surface border border-brand text-brand text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  {activeService}
                  <button onClick={() => setActiveService('')} className="ml-1" aria-label="Remove"><X size={10} /></button>
                </span>
              )}
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 rounded-full animate-spin" />
            </div>
          )}

          {!loading && filteredDesigners.length === 0 && (
            <div className="text-center py-20 text-xs uppercase tracking-widest border border-line rounded-2xl bg-surface text-muted">
              No design professionals align with this combination.
            </div>
          )}

          {!loading && filteredDesigners.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleDesigners.map(d => {
                  const imgUrl = d.avatar || d.profileImage;
                  const finalImgSrc = imgUrl ? ((imgUrl.startsWith('http') || imgUrl.startsWith('data:')) ? imgUrl : `${API_BASE}${imgUrl}`) : null;

                  const portfolioItem = d.portfolio?.[0];
                  let rawCoverUrl = '';
                  if (portfolioItem) {
                    rawCoverUrl = portfolioItem.galleryUrls?.[0] || portfolioItem.image || portfolioItem.imageUrl || portfolioItem.cover || (Array.isArray(portfolioItem.images) ? portfolioItem.images[0] : '');
                  }

                  const coverImageSrc = rawCoverUrl
                    ? ((rawCoverUrl.startsWith('http') || rawCoverUrl.startsWith('data:')) ? rawCoverUrl : `${API_BASE}${rawCoverUrl}`)
                    : `https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=600&q=80`;

                  return (
                    <div
                      key={d._id}
                      onClick={() => navigate(`/designers/${d.slug || d._id}`)}
                      className="bg-surface border border-line rounded-2xl transition-all duration-300 cursor-pointer group flex flex-col justify-between min-h-[340px] relative hover:border-brand hover:shadow-md"
                    >
                      <div className="relative w-full h-28 shrink-0">
                        <div className="absolute inset-0 w-full h-full border-b border-line rounded-t-2xl overflow-hidden">
                          <img
                            src={optimizeImage(coverImageSrc, 600)}
                            alt={d.name}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 sy-image-overlay" />
                        </div>

                        <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-xl border border-line bg-surface shadow-md flex items-center justify-center z-20 p-1 overflow-hidden">
                          {finalImgSrc ? (
                            <img loading="lazy" decoding="async"
                              src={optimizeImage(finalImgSrc, 100)}
                              alt={d.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = 'https://www.somyalaya.com/logo.png';
                                e.currentTarget.className = 'w-full h-full object-contain opacity-90';
                              }}
                            />
                          ) : (
                            <img loading="lazy" decoding="async"
                              src="https://www.somyalaya.com/logo.png"
                              alt="Somyalaya Logo"
                              className="w-full h-full object-contain opacity-90"
                            />
                          )}
                        </div>
                      </div>

                      <div className="px-6 pt-9 flex-1 flex flex-col justify-start">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h3 className="text-[14px] font-bold tracking-wide uppercase leading-relaxed text-ink group-hover:text-brand transition-colors">
                            {d.name}{d.isVerified && <VerifiedBadge />}
                          </h3>
                          {d.experience && (
                            <span className="text-[9px] tracking-wider uppercase whitespace-nowrap text-accent font-semibold">
                              {d.experience} Yrs Exp
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] font-medium tracking-wide normal-case mt-1 line-clamp-2 text-ink-soft">
                          {d.headline || d.specialization || 'Interior Architect & Spatial Luxury Expert'}
                        </p>

                        <div className="flex items-center gap-3 mt-3">
                          {d.signatureStyle && (
                            <span className="text-[9px] font-bold tracking-widest uppercase text-muted">
                              {d.signatureStyle}
                            </span>
                          )}
                          {(d.city || d.location) && (
                            <div className="flex items-center gap-1 text-[9px] tracking-wider uppercase text-muted">
                              <MapPin size={10} className="text-brand" />
                              <span>{d.city || d.location}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="px-6 pb-6 pt-2 shrink-0">
                        <div className="w-full border-t border-line mb-4" />
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate(`/designers/${d.slug || d._id}`); }}
                          className="w-full sy-button-primary py-2.5 text-[10px] tracking-widest uppercase rounded-full"
                        >
                          OPEN STUDIO PROFILE <ArrowUpRight size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {hasMore && (
                <div className="flex justify-center mt-10">
                  <button
                    onClick={() => setVisibleCount(prev => prev + PAGE_SIZE)}
                    className="sy-button-secondary px-8 py-3 text-[11px] uppercase tracking-widest"
                  >
                    View More <ChevronDown size={14} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-[110]">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setSidebarOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-[85%] max-w-sm bg-surface text-ink p-6 overflow-y-auto shadow-xl border-l border-line">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-bold uppercase tracking-widest text-ink">Refine</h3>
              <button onClick={() => setSidebarOpen(false)} className="p-2 text-brand" aria-label="Close"><X size={20} /></button>
            </div>
            <div className="space-y-6">
              <div>
                <p className="text-[10px] uppercase tracking-widest mb-3 text-muted">Specialization</p>
                <div className="flex flex-col gap-2">
                  {SPECIALIZATIONS_LIST.map(spec => (
                    <button key={spec} onClick={() => setActiveSpecialization(prev => prev === spec ? '' : spec)} className={filterBtn(activeSpecialization === spec)}>{spec}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest mb-3 text-muted">Signature Style</p>
                <div className="flex flex-col gap-2">
                  {STYLES_LIST.map(style => (
                    <button key={style} onClick={() => setActiveStyle(prev => prev === style ? '' : style)} className={filterBtn(activeStyle === style)}>{style}</button>
                  ))}
                </div>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="mt-8 w-full sy-button-primary py-3 text-xs uppercase tracking-widest">Apply Filters</button>
          </div>
        </div>
      )}
    </div>
  );
}
