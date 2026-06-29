import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Briefcase, ArrowUpRight, SlidersHorizontal, X, Sparkles, Target, Layers, ChevronDown } from 'lucide-react';
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const PAGE_SIZE = 12;
const SERVICES_LIST = ['Full Turnkey Interiors', '3D Visualization & Rendering', 'Space Planning', 'Luxury Residential Design', 'Modular Kitchen & Wardrobe', 'Lighting Design', 'Bathroom & Vanity Design', 'Commercial Interiors', 'Project Management', 'Sustainable Design'];
const STYLES_LIST = ["Minimalist Modern", "Contemporary Luxury", "Scandinavian Japandi", "Industrial Chic", "Bohemian Eclectic"];
const SPECIALIZATIONS_LIST = ["Luxury Residential", "High-end Villas", "Commercial Offices", "Hospitality"];
const LOCATIONS_LIST = ["Hyderabad", "Bangalore", "Mumbai", "Delhi", "Chennai", "Pune", "Kolkata", "Ahmedabad", "Jaipur", "Noida", "Gurgaon", "Lucknow", "Surat", "Kochi", "Chandigarh", "Indore", "Nagpur", "Visakhapatnam", "Bhopal", "Patna"];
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
    fetch(`${API_BASE}/api/public/designers`).then(res => res.json()).then(data => {
      setDesigners(Array.isArray(data) ? data : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);
  const filteredDesigners = designers.filter(d => {
    const serviceMatch = !activeService || Array.isArray(d.portfolio) && d.portfolio.length > 0 && d.portfolio.some(item => {
      const itemServices = parseServices(item.services);
      return itemServices.includes(activeService.toLowerCase().trim());
    });
    const styleMatch = !activeStyle || d.signatureStyle === activeStyle;
    const specializationMatch = !activeSpecialization || d.specialization === activeSpecialization || d.category === activeSpecialization || Array.isArray(d.categories) && d.categories.includes(activeSpecialization);
    const locationMatch = !activeLocation || (d.city && d.city.toLowerCase().trim() === activeLocation.toLowerCase().trim()) || (d.location && d.location.toLowerCase().trim() === activeLocation.toLowerCase().trim());
    return serviceMatch && styleMatch && specializationMatch && locationMatch;
  });
  // Jab bhi filters change hon, visible count reset kar do taaki naye filter ke 12 hi dikhein
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeService, activeStyle, activeSpecialization, activeLocation]);
  const visibleDesigners = filteredDesigners.slice(0, visibleCount);
  const hasMore = visibleCount < filteredDesigners.length;
  const handleLoadMore = () => {
    setVisibleCount(prev => prev + PAGE_SIZE);
  };
  return <div className="min-h-screen pt-28 pb-20 text-white font-sans bg-gradient-to-b from-[#111c24] to-[#152530]">
      <div className="max-w-7xl mx-auto px-6">

        <div className="mb-12 border-b border-glass-subtle pb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
              <p className="text-[11px] font-bold uppercase tracking-[2px] text-white/50">Verified Network</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(true)} className="flex md:hidden items-center justify-center gap-2 border border-glass-light text-white bg-white/5 hover:bg-white hover:text-[#152530] transition-all rounded-xl px-5 py-3 text-xs font-semibold">
            <SlidersHorizontal size={14} /> Refine Directory
          </button>
        </div>

        <div className="flex gap-8 items-start">

          <aside className="hidden md:flex flex-col w-72 shrink-0 bg-glass-sidebar border border-glass-light shadow-sidebar-depth backdrop-blur-xl rounded-2xl p-5 space-y-8 sticky top-28 max-h-[82vh] overflow-y-auto scrollbar-thin">
            <div>
              <p className="text-[10px] uppercase tracking-[1.5px] text-white/40 mb-3 font-bold flex items-center gap-2 border-b border-glass-subtle pb-1.5">
                <Target size={12} className="text-white/60" /> Specialization
              </p>
              <ul className="space-y-1">
                {SPECIALIZATIONS_LIST.map(spec => <li key={spec}>
                    <button onClick={() => setActiveSpecialization(prev => prev === spec ? '' : spec)} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all truncate border block
                        ${activeSpecialization === spec ? 'bg-white text-[#152530] border-white font-bold shadow-md' : 'bg-transparent text-white/70 border-glass-light hover:bg-white/5 hover:text-white'}`}>
                      {spec}
                    </button>
                  </li>)}
              </ul>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[1.5px] text-white/40 mb-3 font-bold flex items-center gap-2 border-b border-glass-subtle pb-1.5">
                <Sparkles size={12} className="text-white/60" /> Signature Style
              </p>
              <ul className="space-y-1">
                {STYLES_LIST.map(style => <li key={style}>
                    <button onClick={() => setActiveStyle(prev => prev === style ? '' : style)} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all border truncate block
                        ${activeStyle === style ? 'bg-white text-[#152530] border-white font-bold shadow-md' : 'bg-transparent text-white/70 border-glass-light hover:bg-white/5 hover:text-white'}`}>
                      {style}
                    </button>
                  </li>)}
              </ul>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[1.5px] text-white/40 mb-3 font-bold flex items-center gap-2 border-b border-glass-subtle pb-1.5">
                <Layers size={12} className="text-white/60" /> Core Capabilities
              </p>
              <ul className="space-y-1">
                {SERVICES_LIST.map(service => <li key={service}>
                    <button onClick={() => setActiveService(prev => prev === service ? '' : service)} title={service} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all border truncate block
                        ${activeService === service ? 'bg-white text-[#152530] border-white font-bold shadow-md' : 'bg-transparent text-white/70 border-glass-light hover:bg-white/5 hover:text-white'}`}>
                      {service}
                    </button>
                  </li>)}
              </ul>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[1.5px] text-white/40 mb-3 font-bold flex items-center gap-2 border-b border-glass-subtle pb-1.5">
                <MapPin size={12} className="text-white/60" /> Location
              </p>
              <ul className="space-y-1 max-h-56 overflow-y-auto scrollbar-thin pr-1">
                {LOCATIONS_LIST.map(loc => <li key={loc}>
                    <button onClick={() => setActiveLocation(prev => prev === loc ? '' : loc)} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all truncate border block
                        ${activeLocation === loc ? 'bg-white text-[#152530] border-white font-bold shadow-md' : 'bg-transparent text-white/70 border-glass-light hover:bg-white/5 hover:text-white'}`}>
                      {loc}
                    </button>
                  </li>)}
              </ul>
            </div>
          </aside>

          {sidebarOpen && <div className="fixed inset-0 z-50 flex md:hidden">
              <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setSidebarOpen(false)} />
              <div className="relative ml-auto w-80 h-full border-l border-glass-light shadow-glass-depth backdrop-blur-2xl p-6 flex flex-col">
                <div className="flex items-center justify-between mb-6 -mx-6 -mt-6 p-4 border-b border-glass-subtle bg-black/20">
                  <p className="text-xs font-bold uppercase tracking-widest text-white/70">Filter Dashboard</p>
                  <button onClick={() => setSidebarOpen(false)} className="text-white/60 hover:text-white p-1">
                    <X size={18} />
                  </button>
                </div>
                <div className="overflow-y-auto flex-1 pr-1 space-y-6 scrollbar-thin">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/40 mb-2.5 font-bold">Specialization</p>
                    <ul className="space-y-1">
                      {SPECIALIZATIONS_LIST.map(spec => <li key={spec}>
                          <button onClick={() => { setActiveSpecialization(prev => prev === spec ? '' : spec); setSidebarOpen(false); }} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border truncate block ${activeSpecialization === spec ? 'bg-white text-[#152530] border-white font-bold' : 'bg-transparent text-white/70 border-glass-light'}`}>
                            {spec}
                          </button>
                        </li>)}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/40 mb-2.5 font-bold">Design Style</p>
                    <ul className="space-y-1">
                      {STYLES_LIST.map(style => <li key={style}>
                          <button onClick={() => { setActiveStyle(prev => prev === style ? '' : style); setSidebarOpen(false); }} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border truncate block ${activeStyle === style ? 'bg-white text-[#152530] border-white font-bold' : 'bg-transparent text-white/70 border-glass-light'}`}>
                            {style}
                          </button>
                        </li>)}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/40 mb-2.5 font-bold">Services</p>
                    <ul className="space-y-1">
                      {SERVICES_LIST.map(service => <li key={service}>
                          <button onClick={() => { setActiveService(prev => prev === service ? '' : service); setSidebarOpen(false); }} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border truncate block ${activeService === service ? 'bg-white text-[#152530] border-white font-bold' : 'bg-transparent text-white/70 border-glass-light'}`}>
                            {service}
                          </button>
                        </li>)}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/40 mb-2.5 font-bold">Location</p>
                    <ul className="space-y-1">
                      {LOCATIONS_LIST.map(loc => <li key={loc}>
                          <button onClick={() => { setActiveLocation(prev => prev === loc ? '' : loc); setSidebarOpen(false); }} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border truncate block ${activeLocation === loc ? 'bg-white text-[#152530] border-white font-bold' : 'bg-transparent text-white/70 border-glass-light'}`}>
                            {loc}
                          </button>
                        </li>)}
                    </ul>
                  </div>
                </div>
              </div>
            </div>}

          <div className="flex-1 min-w-0">
            {(activeSpecialization || activeStyle || activeService || activeLocation) && <div className="flex flex-wrap items-center gap-2 mb-6 bg-white/5 border border-glass-subtle rounded-xl p-2 px-3">
                <span className="text-xs text-white/40 font-medium">Applied Refinements:</span>
                {activeSpecialization && <span className="flex items-center gap-1 bg-white text-[#152530] font-bold text-[11px] px-2.5 py-0.5 rounded-md shadow-sm">
                    {activeSpecialization}
                    <button onClick={() => setActiveSpecialization('')} className="hover:opacity-60 ml-1"><X size={10} /></button>
                  </span>}
                {activeLocation && <span className="flex items-center gap-1 bg-white/10 border border-glass-light text-white text-[11px] px-2.5 py-0.5 rounded-md">
                    {activeLocation}
                    <button onClick={() => setActiveLocation('')} className="hover:opacity-60 ml-1"><X size={10} /></button>
                  </span>}
                {activeStyle && <span className="flex items-center gap-1 bg-white/10 border border-glass-light text-white text-[11px] px-2.5 py-0.5 rounded-md">
                    {activeStyle}
                    <button onClick={() => setActiveStyle('')} className="hover:opacity-60 ml-1"><X size={10} /></button>
                  </span>}
                {activeService && <span className="flex items-center gap-1 bg-white/10 border border-glass-light text-white text-[11px] px-2.5 py-0.5 rounded-md">
                    {activeService}
                    <button onClick={() => setActiveService('')} className="hover:opacity-60 ml-1"><X size={10} /></button>
                  </span>}
              </div>}

            {loading && <div className="flex items-center justify-center py-32">
                <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin" />
              </div>}

            {!loading && filteredDesigners.length === 0 && <div className="text-center py-24 border border-glass-light rounded-2xl shadow-glass-depth backdrop-blur-md">
                <p className="text-white/50 text-base font-light">No design professionals align with this combination.</p>
                <button onClick={() => { setActiveSpecialization(''); setActiveStyle(''); setActiveService(''); setActiveLocation(''); }} className="mt-4 text-xs font-semibold text-white/80 underline underline-offset-4 hover:text-white transition-all">
                  Reset Framework Filters
                </button>
              </div>}

            {!loading && filteredDesigners.length > 0 && <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {visibleDesigners.map(d => <div key={d._id} className="border border-glass-light rounded-2xl overflow-hidden shadow-glass-depth backdrop-blur-xl transition-all duration-300 flex flex-col group hover:-translate-y-1 hover:border-white/30 bg-[#152530]">

                    {/* ✅ Cover area - dark bg to prevent white flash */}
                    <div className="relative">
                      <div className="h-24 bg-gradient-to-br from-[#1c2e3a] via-[#152530] to-[#0f1e28] border-b border-glass-subtle flex items-start justify-end p-3">
                        {d.signatureStyle && <span className="text-[9px] font-bold text-white uppercase tracking-wider bg-black/40 backdrop-blur-md px-2 py-0.5 rounded-md border border-glass-light">
                            ✨ {d.signatureStyle}
                          </span>}
                      </div>

                      {/* ✅ Avatar - dark bg */}
                      <div className="absolute -bottom-7 left-5">
                        <div className="w-14 h-14 rounded-xl border border-glass-light bg-[#1c2e3a] overflow-hidden shadow-md flex items-center justify-center">
                          {d.avatar || d.profileImage
                            ? <img
                                src={d.avatar || (d.profileImage?.startsWith('http') ? d.profileImage : `${API_BASE}${d.profileImage}`)}
                                alt={d.name}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                style={{ backgroundColor: '#1c2e3a' }}
                              />
                            : <div className="w-full h-full bg-white/5 flex items-center justify-center text-white/50 text-lg font-bold">
                                {d.name?.charAt(0)?.toUpperCase()}
                              </div>}
                        </div>
                      </div>
                    </div>

                    <div className="pt-9 pb-5 px-5 flex flex-col flex-1 bg-gradient-to-b from-[#152530]/50 to-[#0f1e28]/80">
                      <div className="flex-1 space-y-1.5">
                        <h3 className="text-base font-bold text-white group-hover:text-white transition-colors truncate tracking-wide">
                          {d.name}
                        </h3>
                        <p className="text-xs text-white/50 leading-snug line-clamp-2 h-8 font-light">
                          {d.headline || d.specialization || 'Interior Architect & Spatial Designer'}
                        </p>
                        <div className="flex items-center gap-3 pt-2 text-[10px] text-white/40 uppercase font-semibold tracking-wider">
                          {d.city && <span className="flex items-center gap-1.5 truncate">
                              <MapPin size={11} className="text-white/30 shrink-0" /> {d.city}
                            </span>}
                          {d.experience && <span className="flex items-center gap-1.5 shrink-0">
                              <Briefcase size={11} className="text-white/30 shrink-0" /> {d.experience} Yrs
                            </span>}
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-glass-subtle">
                        <button onClick={() => navigate(`/designers/${d._id}`)} className="w-full flex items-center justify-center gap-1.5 bg-white/5 border border-glass-light text-white hover:bg-white hover:text-[#152530] hover:border-white transition-all duration-200 rounded-xl py-2 text-xs font-bold shadow-sm">
                          Open Studio Profile <ArrowUpRight size={13} className="opacity-60 group-hover:opacity-100 transition-opacity" />
                        </button>
                      </div>
                    </div>
                  </div>)}
              </div>

              {hasMore && <div className="flex justify-center mt-10">
                  <button onClick={handleLoadMore} className="flex items-center gap-2 border border-glass-light text-white bg-white/5 hover:bg-white hover:text-[#152530] transition-all rounded-xl px-8 py-3.5 text-xs font-bold uppercase tracking-wider shadow-md">
                    View More
                    <ChevronDown size={14} />
                  </button>
                </div>}
            </>}
          </div>
        </div>
      </div>
    </div>
}