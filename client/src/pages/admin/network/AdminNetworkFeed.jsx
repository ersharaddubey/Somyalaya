import React, { useState, useEffect } from 'react';
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
export default function AdminNetworkFeed() {
  const [designers, setDesigners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  useEffect(() => {
    fetch(`${API_BASE}/api/public/designers`).then(r => r.json()).then(d => {
      setDesigners(Array.isArray(d) ? d : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);
  return <div className="max-w-7xl mx-auto space-y-6">
      
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50 mb-1">
          Designer Network
        </p>
        <h1 className="text-3xl font-black uppercase tracking-wide text-white">
          All Registered Designers
        </h1>
        <p className="text-xs font-semibold text-white/40 mt-1 uppercase tracking-wider">
          {designers.length} designers registered within system
        </p>
      </div>

      
      {loading && <div className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl overflow-hidden shadow-glass-depth">
          <div className="flex items-center justify-center py-24 gap-3 text-white/50 font-bold uppercase tracking-widest text-xs">
            <div className="animate-spin rounded-full h-6 w-6 border-t border-t-white/60 border-white/10" />
            <span>Fetching network profiles...</span>
          </div>
        </div>}

      
      {!loading && designers.length === 0 && <div className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl overflow-hidden p-20 text-center text-white/40 text-xs font-black uppercase tracking-widest">
          Koi designer registered nahi hai
        </div>}

      
      {!loading && designers.length > 0 && <div className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl overflow-hidden shadow-glass-depth">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="text-[10px] font-black uppercase tracking-[0.25em] text-white/50 border-b border-border-glass-subtle bg-black/10">
                  <th className="px-6 py-4">Designer</th>
                  <th className="px-6 py-4">City</th>
                  <th className="px-6 py-4">Experience</th>
                  <th className="px-6 py-4">Specialization</th>
                  <th className="px-6 py-4">Skills Focus</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-glass-subtle/30">
                {designers.map(d => <tr key={d._id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl overflow-hidden bg-white/5 border border-border-glass-subtle shrink-0 flex items-center justify-center shadow-md">
                          {d.profileImage ? <img src={`${API_BASE}${d.profileImage}`} alt={d.name} className="w-full h-full object-cover" /> : <span className="text-white/60 text-xs font-black uppercase">{d.name?.charAt(0)}</span>}
                        </div>
                        <div>
                          <p className="font-black uppercase tracking-wide text-white text-sm">{d.name}</p>
                          <p className="text-xs text-white/40 font-medium tracking-wide mt-0.5">{d.headline || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-white/60 font-semibold uppercase tracking-wider text-xs">{d.city || '—'}</td>
                    <td className="px-6 py-4 text-white/80 font-bold text-xs">{d.experience ? `${d.experience} Yrs` : '—'}</td>
                    <td className="px-6 py-4 text-white/60 font-semibold uppercase tracking-wider text-xs">{d.specialization || '—'}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {d.featuredServices?.length > 0 ? d.featuredServices.slice(0, 2).map((s, i) => <span key={i} className="bg-glass-leads border border-border-glass-subtle text-white text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md">
                              {s}
                            </span>) : <span className="text-white/30 text-xs">—</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div role="button" tabIndex={0} onClick={() => setSelected(d)} onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') setSelected(d);
                }} className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-white/5 text-white border border-border-glass-subtle hover:bg-white hover:text-[#152530] hover:border-white shadow-sm transition-all duration-200 cursor-pointer select-none">
                        View Profile
                      </div>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </div>}

      
      {selected && <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in" onClick={() => setSelected(null)}>
          <div className="bg-[#1c2e3b] border border-border-glass-light rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8 shadow-glass-depth custom-scrollbar animate-scale-up" onClick={e => e.stopPropagation()}>
            
            <div className="flex justify-between items-start mb-6 border-b border-border-glass-subtle pb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white/5 border border-border-glass-subtle flex items-center justify-center shadow-glass-depth shrink-0">
                  {selected.profileImage ? <img src={`${API_BASE}${selected.profileImage}`} className="w-full h-full object-cover" alt={selected.name} /> : <span className="text-white text-xl font-black uppercase">{selected.name?.charAt(0)}</span>}
                </div>
                <div>
                  <h2 className="text-xl font-black uppercase tracking-wide text-white">{selected.name}</h2>
                  <p className="text-xs text-white/50 font-medium tracking-wider uppercase mt-0.5">{selected.headline || 'Interior Professional'}</p>
                  <p className="text-xs text-white/40 font-semibold tracking-wider uppercase mt-1">📍 {selected.city || 'Not Specified'}</p>
                </div>
              </div>
              <div role="button" tabIndex={0} onClick={() => setSelected(null)} onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') setSelected(null);
          }} className="p-2 text-white/40 hover:text-white hover:bg-white/5 border border-transparent hover:border-border-glass-subtle rounded-xl cursor-pointer select-none transition">
                ✕
              </div>
            </div>

            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {[{
            label: 'Experience',
            value: selected.experience ? `${selected.experience} Yrs` : '—'
          }, {
            label: 'Projects Completed',
            value: selected.projectsCompleted ? `${selected.projectsCompleted}+` : '—'
          }, {
            label: 'Signature Style',
            value: selected.signatureStyle || '—'
          }, {
            label: 'Specialization',
            value: selected.specialization || '—'
          }].map((item, i) => <div key={i} className="bg-white/5 border border-border-glass-subtle rounded-xl p-4">
                  <p className="text-[9px] font-black uppercase tracking-widest text-white/40">{item.label}</p>
                  <p className="text-xs font-black uppercase tracking-wide text-white mt-1.5 truncate">{item.value}</p>
                </div>)}
            </div>

            
            {selected.bio && <div className="mb-6 bg-white/5 border border-border-glass-subtle rounded-xl p-5">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2">Professional Biography</p>
                <p className="text-sm text-white/70 leading-relaxed font-medium">{selected.bio}</p>
              </div>}

            
            {selected.featuredServices?.length > 0 && <div className="mb-6">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-3">Core Expertise & Offerings</p>
                <div className="flex flex-wrap gap-2">
                  {selected.featuredServices.map((s, i) => <span key={i} className="bg-glass-slider border border-border-glass-light text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg">
                      {s}
                    </span>)}
                </div>
              </div>}

            
            {selected.socials && Object.keys(selected.socials).length > 0 && <div className="border-t border-border-glass-subtle pt-5">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-3">Network Integrations</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(selected.socials).map(([k, v]) => v && <a key={k} href={v} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 bg-white/5 border border-border-glass-subtle hover:bg-white/10 hover:border-border-glass-light text-white text-xs font-semibold uppercase tracking-wider px-3 py-2 rounded-xl transition">
                      {k} <span className="text-[10px] opacity-40">↗</span>
                    </a>)}
                </div>
              </div>}
          </div>
        </div>}
    </div>;
}
