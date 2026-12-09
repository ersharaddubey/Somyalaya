import React, { useState } from 'react';
import { Trash2, ChevronDown, ChevronUp, MapPin, Home, Package, IndianRupee, Calendar, Phone, Mail, MessageSquare } from 'lucide-react';
const PKG_CLASSES = {
  Essentials: 'bg-surface  ',
  Premium: 'bg-surface  ',
  Luxe: 'bg-surface  '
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
      <span className="mr-0.5">{label}:</span>
      <span className="font-semibold">{value}</span>
    </div> : null;
const RoomsGrid = ({
  rooms
}) => {
  if (!rooms || Object.keys(rooms).length === 0) return null;
  return <div className="mt-3 pt-3 border-t">
      <p className="text-[10px] font-black uppercase tracking-widest mb-2">Rooms</p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(rooms).map(([room, count]) => <span key={room} className="px-2.5 py-1 bg-surface border rounded-md text-xs font-medium">
            {room} {count > 1 && <span className="font-black">×{count}</span>}
          </span>)}
      </div>
    </div>;
};
const LeadCard = ({
  lead,
  onDelete
}) => {
  const [expanded, setExpanded] = useState(false);
  const pkgClass = PKG_CLASSES[lead.package] || 'bg-surface  ';
  const createdAt = lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }) : '—';
  return <div className="bg-surface border rounded-2xl overflow-hidden transition-all duration-200">
      
      <div className="px-5 pt-4 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <h3 className="text-sm font-black uppercase tracking-wide">{lead.name || 'Unnamed'}</h3>
              {lead.package && <span className={`text-[9px] px-2 py-0.5 rounded-md border font-black uppercase tracking-wider ${pkgClass}`}>
                  {lead.package}
                </span>}
              {lead.scope && <span className="text-[9px] px-2 py-0.5 rounded-md border bg-surface font-black uppercase tracking-wider">
                  {SCOPE_LABEL[lead.scope] || lead.scope}
                </span>}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              {lead.phone && <span className="flex items-center gap-1 font-medium">
                  <Phone size={11} /> +91 {lead.phone}
                </span>}
              {lead.email && <span className="flex items-center gap-1 font-medium">
                  <Mail size={11} /> {lead.email}
                </span>}
              {lead.whatsapp && <span className="flex items-center gap-1 font-bold">
                  <MessageSquare size={11} /> WhatsApp
                </span>}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[10px] font-bold uppercase tracking-wider">{createdAt}</span>
            
            <div role="button" tabIndex={0} onClick={() => onDelete(lead._id)} onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') onDelete(lead._id);
          }} className="p-2 bg-surface border border-transparent hover: rounded-xl cursor-pointer transition select-none">
              <Trash2 size={14} />
            </div>
          </div>
        </div>

        
        <div className="flex flex-wrap gap-2 mt-4">
          <InfoPill icon={MapPin} label="City" value={lead.city} className="bg-surface" />
          <InfoPill icon={Home} label="Property" value={lead.propertyType} className="bg-surface" />
          <InfoPill icon={IndianRupee} label="Budget" value={lead.budget} className="bg-surface" />
          <InfoPill icon={Calendar} label="Timeline" value={lead.timeline} className="bg-surface" />
        </div>
      </div>

      
      {lead.rooms && Object.keys(lead.rooms).length > 0 && <>
          <div role="button" tabIndex={0} onClick={() => setExpanded(v => !v)} onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') setExpanded(v => !v);
      }} className="w-full flex items-center justify-between px-5 py-2.5 bg-surface border-t text-xs font-bold bg-surface transition cursor-pointer select-none">
            <span className="uppercase tracking-wider text-[10px]">
              {Object.keys(lead.rooms).length} room{Object.keys(lead.rooms).length > 1 ? 's' : ''} selected
            </span>
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </div>
          {expanded && <div className="px-5 pb-4">
              <RoomsGrid rooms={lead.rooms} />
            </div>}
        </>}

      
      {lead.source && <div className="px-5 pb-3 pt-2 border-t">
          <span className="text-[10px] italic font-medium">Source: {lead.source}</span>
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
    return <div className="flex items-center justify-center py-20 text-sm font-bold uppercase tracking-widest">
        <span className="animate-pulse">Loading leads...</span>
      </div>;
  }
  return <div className="space-y-6">
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[{
        label: 'Total Leads',
        value: leads.length,
        cls: 'bg-surface  '
      }, {
        label: 'Essentials',
        value: counts.Essentials,
        cls: 'bg-surface  '
      }, {
        label: 'Premium',
        value: counts.Premium,
        cls: 'bg-surface  '
      }, {
        label: 'Luxe',
        value: counts.Luxe,
        cls: 'bg-surface  '
      }].map(s => <div key={s.label} className={`rounded-2xl border px-5 py-4 text-center shadow-sm ${s.cls}`}>
            <p className="text-3xl font-black tracking-tight">{s.value}</p>
            <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-1">{s.label}</p>
          </div>)}
      </div>

      
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <input type="text" placeholder="Search by name, phone, city..." value={search} onChange={e => setSearch(e.target.value)} className="flex-1 bg-surface border rounded-xl px-4 py-2.5 text-sm outline-none focus: transition font-medium" />
        <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['All', 'Essentials', 'Premium', 'Luxe'].map(p => <div key={p} role="button" tabIndex={0} onClick={() => setPkgFilter(p)} onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') setPkgFilter(p);
        }} className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all duration-200 cursor-pointer select-none text-center min-w-[80px] ${pkgFilter === p ? 'bg-surface   ' : 'bg-surface   bg-surface '}`}>
              {p}
            </div>)}
        </div>
      </div>

      
      {filtered.length === 0 ? <div className="text-center py-20 bg-surface border rounded-2xl">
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
