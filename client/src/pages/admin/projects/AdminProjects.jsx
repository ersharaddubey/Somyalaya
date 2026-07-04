import React, { useEffect, useState } from 'react';
import { Phone, Mail, MapPin, IndianRupee, Clock, MessageSquare, UserCheck, ChevronDown, Trash2, RefreshCw, Briefcase, Calendar, ShieldAlert, Sparkles, Home } from 'lucide-react';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const STATUS_CONFIG = {
  new: {
    label: 'New Lead',
    color: 'bg-creamypeach/60 text-creamypeach border-creamypeach/60',
    dot: 'bg-creamypeach ring-creamypeach-dark/20'
  },
  contacted: {
    label: 'Contacted',
    color: 'bg-onionwhite/60 text-amber-800 border-amber-200/60',
    dot: 'bg-onionwhite ring-amber-400/20'
  },
  assigned: {
    label: 'Designer Assigned',
    color: 'bg-indigo-50/60 text-indigo-800 border-indigo-200/60',
    dot: 'bg-indigo-500 ring-indigo-400/20'
  },
  quoted: {
    label: 'Quoted',
    color: 'bg-sky-50/60 text-sky-800 border-sky-200/60',
    dot: 'bg-sky-500 ring-sky-400/20'
  },
  converted: {
    label: 'Converted',
    color: 'bg-emerald-50/60 text-emerald-800 border-emerald-200/60',
    dot: 'bg-emerald-500 ring-emerald-400/20'
  },
  dropped: {
    label: 'Dropped',
    color: 'bg-onionwhite text-greycarmine border-onionwhite/80',
    dot: 'bg-onionwhite ring-zinc-300/20'
  }
};
const formatDate = iso => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};
const DesignerAvatar = ({
  name,
  size = 'w-6 h-6'
}) => {
  if (!name) return null;
  return <div className={`${size} rounded-lg bg-obsidianplum text-white flex items-center justify-center text-[10px] font-bold tracking-wider shadow-sm shrink-0`}>
      {name.charAt(0).toUpperCase()}
    </div>;
};
const DetailChip = ({
  icon: Icon,
  label,
  value
}) => {
  if (!value) return null;
  return <div className="flex items-center gap-3 bg-babyblossom/50 rounded-xl border border-onionwhite/40 px-4 py-3 group hover:bg-babyblossom hover:border-onionwhite/70 transition-all duration-200">
      <div className="p-2 bg-babyblossom rounded-lg border border-onionwhite text-greycarmine group-hover:text-obsidianplum group-hover:shadow-sm transition-all shrink-0">
        <Icon size={13} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-widest text-greycarmine/90 mb-0.5">{label}</p>
        <p className="text-xs font-semibold text-obsidianplum truncate">{value}</p>
      </div>
    </div>;
};
const LeadCard = ({
  lead: r,
  designers,
  onAssign,
  onUnassign,
  onStatus,
  onDelete
}) => {
  const [assignOpen, setAssignOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const designer = r.assignedDesigner;
  return <div className="bg-babyblossom rounded-2xl border border-onionwhite/60 shadow-sm hover:shadow-md hover:border-onionwhite/80 transition-all duration-300 overflow-visible">
      
      <div className="bg-babyblossom/40 border-b border-onionwhite/40 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="font-bold text-obsidianplum text-base tracking-tight">{r.name || 'Unknown Customer'}</h3>
            <span className="text-[9px] bg-creamypeach text-creamypeach font-bold uppercase tracking-widest px-2 py-0.5 rounded-md">{r.source || 'Website'}</span>
            {r.whatsapp && <span className="text-[9px] bg-green-100 text-green-700 font-bold uppercase tracking-widest px-2 py-0.5 rounded-md">WhatsApp ✓</span>}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-greycarmine font-medium">
            {r.phone && <span className="flex items-center gap-1.5"><Phone size={12} className="text-greycarmine" /> +91 {r.phone}</span>}
            {r.email && <span className="flex items-center gap-1.5 truncate max-w-[200px]"><Mail size={12} className="text-greycarmine" /> {r.email}</span>}
            {r.city && <span className="flex items-center gap-1.5"><MapPin size={12} className="text-greycarmine" /> {r.city}</span>}
            {r.propertyType && <span className="flex items-center gap-1.5"><Home size={12} className="text-greycarmine" /> {r.propertyType}</span>}
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border ${STATUS_CONFIG[r.status]?.color || 'bg-onionwhite border-onionwhite'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ring-4 ${STATUS_CONFIG[r.status]?.dot || 'bg-onionwhite'}`} />
            {STATUS_CONFIG[r.status]?.label || r.status}
          </span>
          <button onClick={() => onDelete(r._id)} className="p-2 text-greycarmine hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-100">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      
      <div className="px-6 py-5 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <DetailChip icon={IndianRupee} label="Budget" value={r.budget} />
          <DetailChip icon={Clock} label="Timeline" value={r.timeline} />
          <DetailChip icon={Home} label="Property Type" value={r.propertyType} />
          <DetailChip icon={Calendar} label="Received" value={formatDate(r.createdAt)} />
        </div>

        {r.scope && <div className="bg-onionwhite/40 border border-amber-200/50 rounded-xl p-4 flex gap-3">
            <MessageSquare size={14} className="text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-amber-700 mb-0.5">Scope</p>
              <p className="text-xs text-greycarmine leading-relaxed font-medium">{r.scope}</p>
            </div>
          </div>}
      </div>

      
      <div className="bg-babyblossom/20 border-t border-onionwhite px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">

          
          <div className="relative">
            <button onClick={() => {
            setAssignOpen(!assignOpen);
            setStatusOpen(false);
          }} className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold shadow-sm transition-all duration-200 ${designer ? 'bg-obsidianplum text-white border-obsidianplum hover:bg-greycarmine' : 'bg-babyblossom border-onionwhite text-greycarmine hover:border-onionwhite'}`}>
              <UserCheck size={13} />
              <span>{designer ? designer.name : 'Assign Designer'}</span>
              <ChevronDown size={12} className={`opacity-60 transition-transform ${assignOpen ? 'rotate-180' : ''}`} />
            </button>

            {assignOpen && <>
                <div className="fixed inset-0 z-10" onClick={() => setAssignOpen(false)} />
                <div className="absolute left-0 top-full mt-2 w-60 bg-babyblossom border border-onionwhite rounded-xl shadow-xl z-20 overflow-hidden">
                  <div className="p-1.5 space-y-0.5">
                    <p className="text-[9px] uppercase font-bold tracking-widest text-greycarmine px-2.5 py-1.5">Select Designer</p>
                    {designer && <button onClick={() => {
                  onUnassign(r._id);
                  setAssignOpen(false);
                }} className="w-full text-left px-2.5 py-2 text-xs text-rose-600 font-semibold hover:bg-rose-50 rounded-lg">
                        Remove Designer
                      </button>}
                    <div className="border-t border-onionwhite my-1" />
                    {designers.map(d => <button key={d._id} onClick={() => {
                  onAssign(r._id, d._id);
                  setAssignOpen(false);
                }} className={`w-full text-left px-2.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 ${designer?._id === d._id ? 'bg-onionwhite text-obsidianplum' : 'hover:bg-babyblossom'}`}>
                        <DesignerAvatar name={d.name} />
                        <span>{d.name}</span>
                        {designer?._id === d._id && <span className="ml-auto">✓</span>}
                      </button>)}
                  </div>
                </div>
              </>}
          </div>

          
          <div className="relative">
            <button onClick={() => {
            setStatusOpen(!statusOpen);
            setAssignOpen(false);
          }} className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-onionwhite bg-babyblossom text-greycarmine text-xs font-bold hover:border-onionwhite shadow-sm transition-all duration-200">
              <Briefcase size={13} className="text-greycarmine" />
              <span>Update Status</span>
              <ChevronDown size={12} className={`opacity-60 transition-transform ${statusOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {statusOpen && <div className="absolute left-0 top-full mt-2 w-52 bg-babyblossom border border-onionwhite rounded-xl shadow-xl z-20 overflow-hidden">
                <div className="p-1.5 space-y-0.5">
                  <p className="text-[9px] uppercase font-bold tracking-widest text-greycarmine px-2.5 py-1.5">Set Status</p>
                  {Object.entries(STATUS_CONFIG).map(([key, cfg]) => <button key={key} onClick={() => {
                onStatus(r._id, key);
                setStatusOpen(false);
              }} className={`w-full text-left px-2.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-2.5 ${r.status === key ? 'bg-obsidianplum text-white' : 'text-greycarmine hover:bg-babyblossom'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${r.status === key ? 'bg-babyblossom' : cfg.dot.split(' ')[0]}`} />
                      {cfg.label}
                    </button>)}
                </div>
              </div>}
          </div>
        </div>

        {designer && <div className="flex items-center gap-2 text-[11px] text-greycarmine font-semibold">
            <DesignerAvatar name={designer.name} size="w-5 h-5" />
            <span>{designer.name}</span>
            {r.assignedAt && <span className="text-greycarmine">· {formatDate(r.assignedAt)}</span>}
          </div>}
      </div>
    </div>;
};
export default function AdminProjects() {
  const [leads, setLeads] = useState([]);
  const [designers, setDesigners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({
    text: '',
    type: 'success'
  });
  const [filter, setFilter] = useState('all');
  const token = localStorage.getItem('token');
  useEffect(() => {
    fetchAll();
  }, []);
  const authHeaders = (json = false) => ({
    Authorization: `Bearer ${token}`,
    ...(json ? {
      'Content-Type': 'application/json'
    } : {})
  });
  const fetchAll = async () => {
    setLoading(true);
    try {
      const [lRes, dRes] = await Promise.all([fetch(`${BASE}/api/leads`, {
        headers: authHeaders()
      }), fetch(`${BASE}/api/leads/meta/designers`, {
        headers: authHeaders()
      })]);
      const lData = await lRes.json();
      const dData = await dRes.json();
      setLeads(Array.isArray(lData) ? lData : []);
      setDesigners(Array.isArray(dData) ? dData : []);
    } catch (err) {
      console.error(err);
      setMsg({
        text: 'Could not load data',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };
  const flash = (text, type = 'success') => {
    setMsg({
      text,
      type
    });
    setTimeout(() => setMsg({
      text: '',
      type: 'success'
    }), 3000);
  };
  const handleAssign = async (leadId, designerId) => {
    try {
      const res = await fetch(`${BASE}/api/leads/${leadId}/assign`, {
        method: 'PUT',
        headers: authHeaders(true),
        body: JSON.stringify({
          designerId
        })
      });
      if (res.ok) {
        flash('Designer assigned ✅');
        fetchAll();
      } else {
        const e = await res.json().catch(() => ({}));
        flash(e.message || 'Assignment failed', 'error');
      }
    } catch {
      flash('Network error', 'error');
    }
  };
  const handleUnassign = async leadId => {
    try {
      const res = await fetch(`${BASE}/api/leads/${leadId}/unassign`, {
        method: 'PUT',
        headers: authHeaders(true)
      });
      if (res.ok) {
        flash('Designer removed ✅');
        fetchAll();
      } else {
        const e = await res.json().catch(() => ({}));
        flash(e.message || 'Failed', 'error');
      }
    } catch {
      flash('Network error', 'error');
    }
  };
  const handleStatus = async (leadId, status) => {
    try {
      const res = await fetch(`${BASE}/api/leads/${leadId}/status`, {
        method: 'PUT',
        headers: authHeaders(true),
        body: JSON.stringify({
          status
        })
      });
      if (res.ok) {
        flash('Status updated ✅');
        fetchAll();
      } else {
        const e = await res.json().catch(() => ({}));
        flash(e.message || 'Status update failed', 'error');
      }
    } catch {
      flash('Status update failed', 'error');
    }
  };
  const handleDelete = async leadId => {
    if (!window.confirm('Permanently delete this lead?')) return;
    try {
      const res = await fetch(`${BASE}/api/leads/${leadId}`, {
        method: 'DELETE',
        headers: authHeaders()
      });
      if (res.ok) {
        setLeads(prev => prev.filter(l => l._id !== leadId));
        flash('Lead deleted ✅');
      } else {
        flash('Delete failed', 'error');
      }
    } catch {
      flash('Network error', 'error');
    }
  };
  const counts = {
    all: leads.length,
    new: leads.filter(l => l.status === 'new').length,
    contacted: leads.filter(l => l.status === 'contacted').length,
    assigned: leads.filter(l => l.status === 'assigned').length,
    quoted: leads.filter(l => l.status === 'quoted').length,
    converted: leads.filter(l => l.status === 'converted').length
  };
  const filtered = filter === 'all' ? leads : leads.filter(l => l.status === filter);
  const FILTER_TABS = [{
    id: 'all',
    label: 'All Leads'
  }, {
    id: 'new',
    label: 'New',
    indicator: true
  }, {
    id: 'contacted',
    label: 'Contacted'
  }, {
    id: 'assigned',
    label: 'Assigned'
  }, {
    id: 'quoted',
    label: 'Quoted'
  }, {
    id: 'converted',
    label: 'Converted'
  }];
  if (loading) {
    return <div className="flex flex-col items-center justify-center h-96 space-y-3">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-obsidianplum border-t-transparent" />
        <p className="text-xs font-semibold text-greycarmine uppercase tracking-widest animate-pulse">Loading...</p>
      </div>;
  }
  return <div className="max-w-6xl mx-auto px-2 py-6 space-y-8 text-obsidianplum">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-onionwhite/80 pb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-greycarmine uppercase mb-1">
            <Sparkles size={12} className="text-greycarmine" /> Admin
          </div>
          <h1 className="text-2xl text-obsidianplum font-bold tracking-tight">Leads & Projects</h1>
          <p className="text-sm text-greycarmine mt-0.5 font-medium">Assign designers and track lead status — directly.</p>
        </div>
        <button onClick={fetchAll} className="flex items-center gap-2 px-4 py-2.5 border border-onionwhite hover:border-obsidianplum bg-babyblossom text-greycarmine hover:text-obsidianplum rounded-xl text-xs font-bold shadow-sm transition-all duration-200">
          <RefreshCw size={13} className="text-greycarmine" /> Refresh
        </button>
      </div>

      
      {msg.text && <div className={`px-4 py-3.5 rounded-xl text-xs font-semibold border shadow-sm ${msg.type === 'error' ? 'bg-rose-50 text-rose-800 border-rose-200' : 'bg-obsidianplum text-white border-obsidianplum'}`}>
          {msg.text}
        </div>}

      
      <div className="flex gap-1.5 overflow-x-auto pb-2 border-b border-onionwhite scrollbar-none">
        {FILTER_TABS.map(tab => {
        const isActive = filter === tab.id;
        return <button key={tab.id} onClick={() => setFilter(tab.id)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 border whitespace-nowrap shrink-0 ${isActive ? 'bg-obsidianplum text-white border-obsidianplum shadow-sm' : 'bg-babyblossom text-greycarmine border-onionwhite/60 hover:text-obsidianplum hover:border-onionwhite'}`}>
              {tab.indicator && !isActive && counts.new > 0 && <span className="w-1.5 h-1.5 bg-onionwhite rounded-full animate-pulse" />}
              <span>{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${isActive ? 'bg-babyblossom/10 text-white' : 'bg-onionwhite text-greycarmine'}`}>
                {counts[tab.id]}
              </span>
            </button>;
      })}
      </div>

      
      {filtered.length === 0 ? <div className="bg-babyblossom/50 rounded-2xl p-16 text-center border border-dashed border-onionwhite flex flex-col items-center justify-center space-y-2">
          <ShieldAlert size={24} className="text-greycarmine" />
          <p className="text-greycarmine text-sm font-semibold">No leads in this category</p>
        </div> : <div className="space-y-5">
          {filtered.map(lead => <LeadCard key={lead._id} lead={lead} designers={designers} onAssign={handleAssign} onUnassign={handleUnassign} onStatus={handleStatus} onDelete={handleDelete} />)}
        </div>}
    </div>;
}
