import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ArrowUpRight, SlidersHorizontal, X, Sparkles, Target, Layers, ChevronDown } from 'lucide-react';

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

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + PAGE_SIZE);
  };

  return (
    <div className="min-h-screen bg-[#0d151c] text-white antialiased font-sans px-4 md:px-12 pt-42 pb-12">
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
        
        {/* DESKTOP LEFT SIDEBAR */}
        <aside className="hidden md:block md:col-span-1 border border-white/10 rounded-2xl p-5 bg-transparent sticky top-28 max-h-[calc(100vh-16rem)] overflow-y-auto pr-1 space-y-6">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-white mb-3 px-2 flex items-center gap-2 border-b border-white/10 pb-1.5 opacity-50">
              <Target size={12} /> SPECIALIZATION
            </p>
            <div className="flex flex-col gap-2">
              {SPECIALIZATIONS_LIST.map(spec => (
                <button
                  key={spec}
                  onClick={() => setActiveSpecialization(prev => prev === spec ? '' : spec)}
                  className={`w-full flex items-center justify-center px-4 py-2.5 rounded-full text-[11px] uppercase tracking-wider transition-all duration-200 border ${
                    activeSpecialization === spec ? 'bg-white/10 text-white border-white/30 shadow-md' : 'bg-transparent text-white border-white/10 hover:border-white/30'
                  }`}
                >
                  <span className="text-center tracking-widest truncate">{spec}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-widest text-white mb-3 px-2 flex items-center gap-2 border-b border-white/10 pb-1.5 opacity-50">
              <Sparkles size={12} /> SIGNATURE STYLE
            </p>
            <div className="flex flex-col gap-2">
              {STYLES_LIST.map(style => (
                <button
                  key={style}
                  onClick={() => setActiveStyle(prev => prev === style ? '' : style)}
                  className={`w-full flex items-center justify-center px-4 py-2.5 rounded-full text-[11px] uppercase tracking-wider transition-all duration-200 border ${
                    activeStyle === style ? 'bg-white/10 text-white border-white/30 shadow-md' : 'bg-transparent text-white border-white/10 hover:border-white/30'
                  }`}
                >
                  <span className="text-center tracking-widest truncate">{style}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-widest text-white mb-3 px-2 flex items-center gap-2 border-b border-white/10 pb-1.5 opacity-50">
              <Layers size={12} /> CORE CAPABILITIES
            </p>
            <div className="flex flex-col gap-2">
              {SERVICES_LIST.map(service => (
                <button
                  key={service}
                  onClick={() => setActiveService(prev => prev === service ? '' : service)}
                  title={service}
                  className={`w-full flex items-center justify-center px-4 py-2.5 rounded-full text-[11px] uppercase tracking-wider duration-200 border ${
                    activeService === service ? 'bg-white/10 text-white border-white/30 shadow-md' : 'bg-transparent text-white border-white/10 hover:border-white/30'
                  }`}
                >
                  <span className="text-center tracking-widest truncate">{service}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-widest text-white mb-3 px-2 flex items-center gap-2 border-b border-white/10 pb-1.5 opacity-50">
              <MapPin size={12} /> LOCATION
            </p>
            <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
              {dynamicLocations.map(loc => (
                <button
                  key={loc}
                  onClick={() => setActiveLocation(prev => prev === loc ? '' : loc)}
                  className={`w-full flex items-center justify-center px-4 py-2.5 rounded-full text-[11px] uppercase tracking-wider duration-200 border ${
                    activeLocation === loc ? 'bg-white/10 text-white border-white/30 shadow-md' : 'bg-transparent text-white border-white/10 hover:border-white/30'
                  }`}
                >
                  <span className="text-center tracking-widest truncate">{loc}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* RIGHT MAIN LAYOUT GRID */}
        <div className="col-span-1 md:col-span-3 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <h2 className="text-xl uppercase tracking-widest text-white">
                {activeLocation ? `${activeLocation} NETWORK` : 'ALL DESIGNERS'}
              </h2>
              <p className="text-[10px] uppercase tracking-widest text-white mt-1 opacity-60">
                {filteredDesigners.length} Items Available
              </p>
            </div>
            <button onClick={() => setSidebarOpen(true)} className="flex md:hidden items-center justify-center gap-2 border border-white/15 text-white bg-white/5 hover:bg-white hover:text-[#0d151c] transition-all rounded-xl px-5 py-3 text-xs font-semibold">
              <SlidersHorizontal size={14} /> Refine Directory
            </button>
          </div>

          {/* Filter Tags */}
          {(activeSpecialization || activeStyle || activeService || activeLocation) && (
            <div className="flex flex-wrap items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-2 px-3">
              <span className="text-[10px] text-white/40 uppercase tracking-wider font-semibold">Refinements:</span>
              {activeSpecialization && (
                <span className="flex items-center gap-1 bg-white/10 border border-white/20 text-white text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  {activeSpecialization}
                  <button onClick={() => setActiveSpecialization('')} className="ml-1"><X size={10} /></button>
                </span>
              )}
              {activeLocation && (
                <span className="flex items-center gap-1 bg-white/10 border border-white/20 text-white text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  {activeLocation}
                  <button onClick={() => setActiveLocation('')} className="ml-1"><X size={10} /></button>
                </span>
              )}
              {activeStyle && (
                <span className="flex items-center gap-1 bg-white/10 border border-white/20 text-white text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  {activeStyle}
                  <button onClick={() => setActiveStyle('')} className="ml-1"><X size={10} /></button>
                </span>
              )}
              {activeService && (
                <span className="flex items-center gap-1 bg-white/10 border border-white/20 text-white text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  {activeService}
                  <button onClick={() => setActiveService('')} className="ml-1"><X size={10} /></button>
                </span>
              )}
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full animate-spin" />
            </div>
          )}

          {!loading && filteredDesigners.length === 0 && (
            <div className="text-center py-20 text-white text-xs uppercase tracking-widest border border-white/5 rounded-2xl">
              No design professionals align with this combination.
            </div>
          )}

          {!loading && filteredDesigners.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleDesigners.map(d => {
                  // Profile Image Mapping
                  const imgUrl = d.avatar || d.profileImage;
                  const finalImgSrc = imgUrl ? ((imgUrl.startsWith('http') || imgUrl.startsWith('data:')) ? imgUrl : `${API_BASE}${imgUrl}`) : null;

                  // Fixed Banner/Cover Image Resolution Logic
                  const portfolioItem = d.portfolio?.[0];
                  let rawCoverUrl = '';
                  if (portfolioItem) {
                    rawCoverUrl = portfolioItem.image || portfolioItem.imageUrl || portfolioItem.cover || (Array.isArray(portfolioItem.images) ? portfolioItem.images[0] : '');
                  }
                  
                  // Safe fallback to Unsplash placeholder matching designer's headline if portfolio image is absent
                  const coverImageSrc = rawCoverUrl 
                    ? ((rawCoverUrl.startsWith('http') || rawCoverUrl.startsWith('data:')) ? rawCoverUrl : `${API_BASE}${rawCoverUrl}`) 
                    : `https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=600&q=80`;

                  return (
                    <div 
                      key={d._id} 
                      onClick={() => navigate(`/designers/${d._id}`)}
                      className="bg-transparent border border-white/20 rounded-2xl hover:border-white/40 transition-all duration-300 cursor-pointer group flex flex-col justify-between min-h-[340px] relative"
                    >
                      {/* Top Cover Image Area */}
                      <div className="relative w-full h-28 shrink-0">
                        <div className="absolute inset-0 w-full h-full bg-[#111a22] border-b border-white/10 rounded-t-2xl overflow-hidden">
                          <div className="absolute inset-0 w-full h-full">
                            <img 
                              src={coverImageSrc} 
                              alt={d.name} 
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover opacity-65 group-hover:scale-105 transition-transform duration-500" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0d151c]/90 to-transparent" />
                          </div>
                        </div>

                        {/* Overlay Profile Badge */}
                        <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-xl border border-white/20 bg-[#16222c] shadow-md flex items-center justify-center z-20 p-1 overflow-hidden">
                          {finalImgSrc ? (
                            <img 
                              src={finalImgSrc} 
                              alt={d.name} 
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = 'https://www.somyalaya.com/logo.png';
                                e.currentTarget.className = 'w-full h-full object-contain opacity-90';
                              }}
                            />
                          ) : (
                            <img 
                              src="https://www.somyalaya.com/logo.png" 
                              alt="Somyalaya Logo" 
                              className="w-full h-full object-contain opacity-90"
                            />
                          )}
                        </div>
                      </div>

                      {/* Content Section */}
                      <div className="px-6 pt-9 flex-1 flex flex-col justify-start">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h3 className="text-white text-[14px] font-bold tracking-wide uppercase leading-relaxed group-hover:text-white/90 transition-colors">
                            {d.name}
                          </h3>
                          {d.experience && (
                            <span className="text-[9px] text-white/40 tracking-wider uppercase whitespace-nowrap">
                              {d.experience} Yrs Exp
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-white/50 font-medium tracking-wide normal-case mt-1 line-clamp-2">
                          {d.headline || d.specialization || 'Interior Architect & Spatial Luxury Expert'}
                        </p>

                        <div className="flex items-center gap-3 mt-3">
                          {d.signatureStyle && (
                            <span className="text-[9px] text-white font-bold tracking-widest uppercase opacity-40">
                              {d.signatureStyle}
                            </span>
                          )}
                          {(d.city || d.location) && (
                            <div className="flex items-center gap-1 text-[9px] text-white/40 tracking-wider uppercase">
                              <MapPin size={10} className="opacity-50" />
                              <span>{d.city || d.location}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Section */}
                      <div className="px-6 pb-6 pt-2 shrink-0">
                        <div className="w-full border-t border-white/10 mb-4" />
                        <button 
                          onClick={(e) => { e.stopPropagation(); navigate(`/designers/${d._id}`); }}
                          className="w-full flex items-center justify-center gap-2 border border-white/10 text-white bg-white/5 hover:bg-white hover:text-[#0d151c] transition-all rounded-full py-2.5 text-[10px] font-bold tracking-widest uppercase"
                        >
                          OPEN STUDIO PROFILE <ArrowUpRight size={12} className="opacity-70" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {hasMore && (
                <div className="flex justify-center mt-10">
                  <button onClick={handleLoadMore} className="flex items-center gap-2 border border-white/10 text-white bg-transparent hover:border-white/30 transition-all rounded-full px-8 py-3 text-[11px] uppercase tracking-widest shadow-md">
                    View More <ChevronDown size={14} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* RESPONSIVE MOBILE OVERLAY SIDEBAR */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setSidebarOpen(false)} />
          <div className="relative ml-auto w-80 h-full bg-[#0d151c] border-l border-white/10 p-6 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
              <p className="text-xs uppercase tracking-widest text-white">Filter Dashboard</p>
              <button onClick={() => setSidebarOpen(false)} className="text-white/60 hover:text-white p-1">
                <X size={18} />
              </button>
            </div>
            
            <div className="overflow-y-auto flex-1 space-y-6 pr-1 pb-10">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-white/50 mb-3 pb-1 border-b border-white/5">Specialization</p>
                <div className="flex flex-col gap-1.5">
                  {SPECIALIZATIONS_LIST.map(spec => (
                    <button key={spec} onClick={() => { setActiveSpecialization(prev => prev === spec ? '' : spec); setSidebarOpen(false); }} className={`w-full text-center py-2 rounded-full text-[10px] uppercase border ${activeSpecialization === spec ? 'bg-white/10 text-white border-white/30' : 'bg-transparent text-white/70 border-white/5'}`}>{spec}</button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-widest text-white/50 mb-3 pb-1 border-b border-white/5">Signature Style</p>
                <div className="flex flex-col gap-1.5">
                  {STYLES_LIST.map(style => (
                    <button key={style} onClick={() => { setActiveStyle(prev => prev === style ? '' : style); setSidebarOpen(false); }} className={`w-full text-center py-2 rounded-full text-[10px] uppercase border ${activeStyle === style ? 'bg-white/10 text-white border-white/30' : 'bg-transparent text-white/70 border-white/5'}`}>{style}</button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-widest text-white/50 mb-3 pb-1 border-b border-white/5">Core Capabilities</p>
                <div className="flex flex-col gap-1.5">
                  {SERVICES_LIST.map(service => (
                    <button key={service} onClick={() => { setActiveService(prev => prev === service ? '' : service); setSidebarOpen(false); }} className={`w-full text-center py-2 rounded-full text-[10px] uppercase border ${activeService === service ? 'bg-white/10 text-white border-white/30' : 'bg-transparent text-white/70 border-white/5'}`}>{service}</button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-widest text-white/50 mb-3 pb-1 border-b border-white/5">Location</p>
                <div className="flex flex-col gap-1.5">
                  {dynamicLocations.map(loc => (
                    <button key={loc} onClick={() => { setActiveLocation(prev => prev === loc ? '' : loc); setSidebarOpen(false); }} className={`w-full text-center py-2 rounded-full text-[10px] uppercase border ${activeLocation === loc ? 'bg-white/10 text-white border-white/30' : 'bg-transparent text-white/70 border-white/5'}`}>{loc}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}