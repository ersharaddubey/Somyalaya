import React, { useState } from 'react';
import { Trash2, ChevronDown, ChevronUp, MapPin, Home, Package, IndianRupee, Calendar, Phone, Mail, MessageSquare } from 'lucide-react';
const PKG_CLASSES = {
  Essentials: 'bg-glass-leads border-border-glass-subtle text-white/90',
  Premium: 'bg-glass-projects border-border-glass-subtle text-white/90',
  Luxe: 'bg-glass-slider border-border-glass-subtle text-white/90'
};
const SCOPE_LABEL = {
  'new-home': 'New Home',
  'renovation': 'Renovation'
};
const InfoPill = ({
  icon: Icon,
  label,
  value,
  className = ''
}) => value ? <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${className}`}>
      <Icon size={12} className="shrink-0 opacity-70" />
      <span className="text-white/50 mr-0.5">{label}:</span>
      <span className="text-white font-semibold">{value}</span>
    </div> : null;
const RoomsGrid = ({
  rooms
}) => {
  if (!rooms || Object.keys(rooms).length === 0) return null;
  return <div className="mt-3 pt-3 border-t border-border-glass-subtle">
      <p className="text-[10px] font-black uppercase tracking-widest text-white/50 mb-2">Rooms</p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(rooms).map(([room, count]) => <span key={room} className="px-2.5 py-1 bg-white/5 border border-border-glass-subtle rounded-md text-xs text-white/80 font-medium">
            {room} {count > 1 && <span className="text-white font-black">×{count}</span>}
          </span>)}
      </div>
    </div>;
};
const LeadCard = ({
  lead,
  onDelete
}) => {
  const [expanded, setExpanded] = useState(false);
  const pkgClass = PKG_CLASSES[lead.package] || 'bg-white/5 border-border-glass-subtle text-white/80';
  const createdAt = lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }) : '—';
  return <div className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl overflow-hidden hover:shadow-glass-depth transition-all duration-200">
      
      <div className="px-5 pt-4 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <h3 className="text-sm font-black uppercase tracking-wide text-white">{lead.name || 'Unnamed'}</h3>
              {lead.package && <span className={`text-[9px] px-2 py-0.5 rounded-md border font-black uppercase tracking-wider ${pkgClass}`}>
                  {lead.package}
                </span>}
              {lead.scope && <span className="text-[9px] px-2 py-0.5 rounded-md border bg-white/5 text-white/70 border-border-glass-subtle font-black uppercase tracking-wider">
                  {SCOPE_LABEL[lead.scope] || lead.scope}
                </span>}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/60">
              {lead.phone && <span className="flex items-center gap-1 font-medium">
                  <Phone size={11} /> +91 {lead.phone}
                </span>}
              {lead.email && <span className="flex items-center gap-1 font-medium">
                  <Mail size={11} /> {lead.email}
                </span>}
              {lead.whatsapp && <span className="flex items-center gap-1 text-emerald-400 font-bold">
                  <MessageSquare size={11} /> WhatsApp
                </span>}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[10px] text-white/40 font-bold uppercase tracking-wider">{createdAt}</span>
            
            <div role="button" tabIndex={0} onClick={() => onDelete(lead._id)} onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') onDelete(lead._id);
          }} className="p-2 text-white/50 hover:text-red-400 hover:bg-white/5 border border-transparent hover:border-border-glass-subtle rounded-xl cursor-pointer transition select-none">
              <Trash2 size={14} />
            </div>
          </div>
        </div>

        
        <div className="flex flex-wrap gap-2 mt-4">
          <InfoPill icon={MapPin} label="City" value={lead.city} className="bg-white/5 border-border-glass-subtle" />
          <InfoPill icon={Home} label="Property" value={lead.propertyType} className="bg-white/5 border-border-glass-subtle" />
          <InfoPill icon={IndianRupee} label="Budget" value={lead.budget} className="bg-glass-slider border-border-glass-light text-white" />
          <InfoPill icon={Calendar} label="Timeline" value={lead.timeline} className="bg-white/5 border-border-glass-subtle" />
        </div>
      </div>

      
      {lead.rooms && Object.keys(lead.rooms).length > 0 && <>
          <div role="button" tabIndex={0} onClick={() => setExpanded(v => !v)} onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') setExpanded(v => !v);
      }} className="w-full flex items-center justify-between px-5 py-2.5 bg-white/5 border-t border-border-glass-subtle text-xs font-bold text-white/60 hover:text-white hover:bg-white/10 transition cursor-pointer select-none">
            <span className="uppercase tracking-wider text-[10px]">
              {Object.keys(lead.rooms).length} room{Object.keys(lead.rooms).length > 1 ? 's' : ''} selected
            </span>
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </div>
          {expanded && <div className="px-5 pb-4 bg-black/10">
              <RoomsGrid rooms={lead.rooms} />
            </div>}
        </>}

      
      {lead.source && <div className="px-5 pb-3 pt-2 border-t border-border-glass-subtle/30 bg-black/5">
          <span className="text-[10px] text-white/40 italic font-medium">Source: {lead.source}</span>
        </div>}
    </div>;
};
const LeadGenQuotesTab = ({
  leads = [],
  loading,
  onDelete
}) => {
  const [search, setSearch] = useState('');
  const [pkgFilter, setPkgFilter] = useState('All');
  const filtered = leads.filter(l => {
    const q = search.toLowerCase();
    const matchSearch = (l.name || '').toLowerCase().includes(q) || (l.phone || '').includes(q) || (l.city || '').toLowerCase().includes(q) || (l.email || '').toLowerCase().includes(q);
    const matchPkg = pkgFilter === 'All' || l.package === pkgFilter;
    return matchSearch && matchPkg;
  });
  const counts = {
    Essentials: 0,
    Premium: 0,
    Luxe: 0
  };
  leads.forEach(l => {
    if (l.package && counts[l.package] !== undefined) counts[l.package]++;
  });
  if (loading) {
    return <div className="flex items-center justify-center py-20 text-white/50 text-sm font-bold uppercase tracking-widest">
        <span className="animate-pulse">Loading leads...</span>
      </div>;
  }
  return <div className="space-y-6">
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[{
        label: 'Total Leads',
        value: leads.length,
        cls: 'bg-glass-sidebar border-border-glass-light text-white'
      }, {
        label: 'Essentials',
        value: counts.Essentials,
        cls: 'bg-glass-leads border-border-glass-subtle text-white'
      }, {
        label: 'Premium',
        value: counts.Premium,
        cls: 'bg-glass-projects border-border-glass-subtle text-white'
      }, {
        label: 'Luxe',
        value: counts.Luxe,
        cls: 'bg-glass-slider border-border-glass-subtle text-white'
      }].map(s => <div key={s.label} className={`rounded-2xl border px-5 py-4 text-center shadow-sm ${s.cls}`}>
            <p className="text-3xl font-black tracking-tight">{s.value}</p>
            <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-1">{s.label}</p>
          </div>)}
      </div>

      
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <input type="text" placeholder="Search by name, phone, city..." value={search} onChange={e => setSearch(e.target.value)} className="flex-1 bg-white/5 border border-border-glass-subtle rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-border-glass-light transition placeholder:text-white/40 font-medium" />
        <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['All', 'Essentials', 'Premium', 'Luxe'].map(p => <div key={p} role="button" tabIndex={0} onClick={() => setPkgFilter(p)} onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') setPkgFilter(p);
        }} className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all duration-200 cursor-pointer select-none text-center min-w-[80px] ${pkgFilter === p ? 'bg-white text-[#152530] border-white shadow-glass-depth' : 'bg-white/5 text-white/70 border-border-glass-subtle hover:bg-white/10 hover:text-white'}`}>
              {p}
            </div>)}
        </div>
      </div>

      
      {filtered.length === 0 ? <div className="text-center py-20 bg-glass-sidebar border border-border-glass-subtle rounded-2xl text-white/40">
          <Package size={40} className="mx-auto mb-4 opacity-20" />
          <p className="text-sm font-black uppercase tracking-wider">
            {leads.length === 0 ? 'No leads yet' : 'No results found'}
          </p>
          {leads.length === 0 && <p className="text-xs mt-1.5 opacity-60 font-medium">Leads from the website quote form will appear here</p>}
        </div> : <div className="space-y-4">
          {filtered.map(lead => <LeadCard key={lead._id} lead={lead} onDelete={onDelete} />)}
        </div>}
    </div>;
};
export default LeadGenQuotesTab;
