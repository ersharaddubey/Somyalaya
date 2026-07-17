import React, { useEffect, useState } from 'react';
import { 
  Phone, Mail, MapPin, IndianRupee, Clock, MessageSquare, 
  UserCheck, ChevronDown, Trash2, RefreshCw, Briefcase, 
  Calendar, ShieldAlert, Sparkles, Home, Link2, X, 
  Eye, CheckCircle2, User, ClipboardList
} from 'lucide-react';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const STATUS_CONFIG = {
  new: { label: 'New Lead', color: 'bg-creamypeach/60 text-creamypeach border-creamypeach/60', dot: 'bg-creamypeach ring-creamypeach-dark/20' },
  contacted: { label: 'Contacted', color: 'bg-onionwhite/60 text-amber-800 border-amber-200/60', dot: 'bg-onionwhite ring-amber-400/20' },
  assigned: { label: 'Designer Assigned', color: 'bg-indigo-50/60 text-indigo-800 border-indigo-200/60', dot: 'bg-indigo-500 ring-indigo-400/20' },
  quoted: { label: 'Quoted', color: 'bg-sky-50/60 text-sky-800 border-sky-200/60', dot: 'bg-sky-500 ring-sky-400/20' },
  converted: { label: 'Converted', color: 'bg-emerald-50/60 text-emerald-800 border-emerald-200/60', dot: 'bg-emerald-500 ring-emerald-400/20' },
  dropped: { label: 'Dropped', color: 'bg-onionwhite text-greycarmine border-onionwhite/80', dot: 'bg-onionwhite ring-zinc-300/20' }
};

const formatDate = iso => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
};

const DesignerAvatar = ({ name, size = 'w-6 h-6' }) => {
  if (!name) return null;
  return (
    <div className={`${size} rounded-lg bg-obsidianplum text-white flex items-center justify-center text-[10px] font-bold tracking-wider shadow-sm shrink-0`}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
};

const DetailChip = ({ icon: Icon, label, value }) => {
  if (!value) return null;
  return (
    <div className="flex items-center gap-3 bg-babyblossom/50 rounded-xl border border-onionwhite/40 px-4 py-3 group hover:bg-babyblossom hover:border-onionwhite/70 transition-all duration-200">
      <div className="p-2 bg-babyblossom rounded-lg border border-onionwhite text-greycarmine group-hover:text-obsidianplum group-hover:shadow-sm transition-all shrink-0">
        <Icon size={13} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-widest text-greycarmine/90 mb-0.5">{label}</p>
        <p className="text-xs font-semibold text-obsidianplum truncate">{value}</p>
      </div>
    </div>
  );
};

const DEFAULT_DESIGNER_EMAIL = 'designer@somyalaya.com';

const getSortedDesigners = (designers, leadCity) => {
  const leadState = leadCity ? designers.find(d => d.city === leadCity)?.state : null;
  const rank = (d) => {
    if (d.email === DEFAULT_DESIGNER_EMAIL) return 0;
    if (leadCity && d.city === leadCity) return 1;
    if (leadState && d.state === leadState) return 2;
    return 3;
  };
  return [...designers].sort((a, b) => rank(a) - rank(b));
};

const LeadCard = ({ lead: r, designers, onAssign, onUnassign, onStatus, onDelete }) => {
  const [assignOpen, setAssignOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const designer = r.assignedDesigner;
  
  const leadState = r.city ? designers.find(d => d.city === r.city)?.state : null;
  const sortedDesigners = getSortedDesigners(designers, r.city);

  return (
    <div className="bg-babyblossom rounded-2xl border border-onionwhite/60 shadow-sm hover:shadow-md hover:border-onionwhite/80 transition-all duration-300 overflow-visible">
      {/* Header */}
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

      {/* Details */}
      <div className="px-6 py-5 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <DetailChip icon={IndianRupee} label="Budget" value={r.budget} />
          <DetailChip icon={Clock} label="Timeline" value={r.timeline} />
          <DetailChip icon={Home} label="Property Type" value={r.propertyType} />
          <DetailChip icon={Calendar} label="Received" value={formatDate(r.createdAt)} />
        </div>

        {r.scope && (
          <div className="bg-onionwhite/40 border border-amber-200/50 rounded-xl p-4 flex gap-3">
            <MessageSquare size={14} className="text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-amber-700 mb-0.5">Scope</p>
              <p className="text-xs text-greycarmine leading-relaxed font-medium">{r.scope}</p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="bg-babyblossom/20 border-t border-onionwhite px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Assign Designer */}
          <div className="relative">
            <button 
              onClick={() => { setAssignOpen(!assignOpen); setStatusOpen(false); }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold shadow-sm transition-all duration-200 ${designer ? 'bg-obsidianplum text-white border-obsidianplum hover:bg-greycarmine' : 'bg-babyblossom border-onionwhite text-greycarmine hover:border-onionwhite'}`}
            >
              <UserCheck size={13} />
              <span>{designer ? designer.name : 'Assign Designer'}</span>
              <ChevronDown size={12} className={`opacity-60 transition-transform ${assignOpen ? 'rotate-180' : ''}`} />
            </button>

            {assignOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setAssignOpen(false)} />
                <div className="absolute left-0 top-full mt-2 w-64 bg-babyblossom border border-onionwhite rounded-xl shadow-xl z-20 overflow-hidden max-h-80 overflow-y-auto">
                  <div className="p-1.5 space-y-0.5">
                    <p className="text-[9px] uppercase font-bold tracking-widest text-greycarmine px-2.5 py-1.5">Select Designer</p>
                    {designer && (
                      <button onClick={() => { onUnassign(r._id); setAssignOpen(false); }} className="w-full text-left px-2.5 py-2 text-xs text-rose-600 font-semibold hover:bg-rose-50 rounded-lg">
                        Remove Designer
                      </button>
                    )}
                    <div className="border-t border-onionwhite my-1" />
                    {sortedDesigners.map(d => {
                      const isDefault = d.email === DEFAULT_DESIGNER_EMAIL;
                      const isSameCity = r.city && d.city === r.city;
                      const isSameState = !isSameCity && leadState && d.state === leadState;
                      let tag = '';
                      if (isDefault) tag = 'Default';
                      else if (isSameCity) tag = 'Same city';
                      else if (isSameState) tag = 'Same state';

                      return (
                        <button 
                          key={d._id} 
                          onClick={() => { onAssign(r._id, d._id); setAssignOpen(false); }}
                          className={`w-full text-left px-2.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 ${designer?._id === d._id ? 'bg-onionwhite text-obsidianplum' : 'hover:bg-babyblossom'}`}
                        >
                          <DesignerAvatar name={d.name} />
                          <div className="flex-1 min-w-0">
                            <span className="block truncate">{d.name}</span>
                            {(d.city || tag) && <span className="block text-[9px] text-greycarmine/60 font-normal truncate">{d.city}{tag ? ` · ${tag}` : ''}</span>}
                          </div>
                          {designer?._id === d._id && <span className="ml-auto shrink-0">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Update Status */}
          <div className="relative">
            <button 
              onClick={() => { setStatusOpen(!statusOpen); setAssignOpen(false); }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-onionwhite bg-babyblossom text-greycarmine text-xs font-bold hover:border-onionwhite shadow-sm transition-all duration-200"
            >
              <Briefcase size={13} className="text-greycarmine" />
              <span>Update Status</span>
              <ChevronDown size={12} className={`opacity-60 transition-transform ${statusOpen ? 'rotate-180' : ''}`} />
            </button>

            {statusOpen && (
              <div className="absolute left-0 top-full mt-2 w-52 bg-babyblossom border border-onionwhite rounded-xl shadow-xl z-20 overflow-hidden">
                <div className="p-1.5 space-y-0.5">
                  <p className="text-[9px] uppercase font-bold tracking-widest text-greycarmine px-2.5 py-1.5">Set Status</p>
                  {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                    <button 
                      key={key} 
                      onClick={() => { onStatus(r._id, key); setStatusOpen(false); }}
                      className={`w-full text-left px-2.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-2.5 ${r.status === key ? 'bg-obsidianplum text-white' : 'text-greycarmine hover:bg-babyblossom'}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${r.status === key ? 'bg-babyblossom' : cfg.dot.split(' ')[0]}`} />
                      {cfg.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {designer && (
          <div className="flex items-center gap-2 text-[11px] text-greycarmine font-semibold">
            <DesignerAvatar name={designer.name} size="w-5 h-5" />
            <span>{designer.name}</span>
            {r.assignedAt && <span className="text-greycarmine">· {formatDate(r.assignedAt)}</span>}
          </div>
        )}
      </div>
    </div>
  );
};

const DESIGN_LINK_STATUS_LABEL = {
  none: { label: 'Not Submitted', color: 'bg-onionwhite text-greycarmine border-onionwhite' },
  pending_admin: { label: 'Pending Approval', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  approved: { label: 'Approved', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rejected: { label: 'Rejected', color: 'bg-rose-50 text-rose-700 border-rose-200' }
};

const formatDateTime = iso => {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
};

// 🔥 Ek hi modal me sab kuch: customer ka message, designer ne jo design link bheja
// uska poora status, aur appointment ki poori details — jaisa admin ne maanga tha.
const ProjectDetailsModal = ({ project, appointments, onClose }) => {
  const [tab, setTab] = useState('message');
  if (!project) return null;

  const customer = project.customer || {};
  const relatedAppointments = appointments.filter(
    a => a.customer && customer._id && a.customer._id === customer._id
  );
  const linkInfo = DESIGN_LINK_STATUS_LABEL[project.designLinkStatus] || DESIGN_LINK_STATUS_LABEL.none;

  const TABS = [
    { id: 'message', label: 'Customer & Message', icon: MessageSquare },
    { id: 'link', label: 'Design Link', icon: Link2 },
    { id: 'appointment', label: 'Appointments', icon: Calendar }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidianplum/40 backdrop-blur-sm">
      <div className="bg-babyblossom rounded-2xl border border-onionwhite shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-onionwhite/60 shrink-0">
          <div>
            <h3 className="font-bold text-obsidianplum text-base">{customer.name || project.name || 'Project Details'}</h3>
            <p className="text-xs text-greycarmine font-medium">{customer.email || project.email || '—'}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-greycarmine hover:text-obsidianplum hover:bg-onionwhite/40 transition-all">
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 px-6 pt-4 border-b border-onionwhite/40 shrink-0">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-t-xl text-xs font-bold transition-all border-b-2 ${
                tab === t.id ? 'border-obsidianplum text-obsidianplum' : 'border-transparent text-greycarmine hover:text-obsidianplum'
              }`}
            >
              <t.icon size={13} /> {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {tab === 'message' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <DetailChip icon={Phone} label="Phone" value={customer.phone || project.phone} />
                <DetailChip icon={Mail} label="Email" value={customer.email || project.email} />
                <DetailChip icon={MapPin} label="City" value={project.city} />
                <DetailChip icon={Home} label="Property Type" value={project.propertyType} />
                <DetailChip icon={IndianRupee} label="Budget" value={project.budget} />
                <DetailChip icon={Clock} label="Timeline" value={project.timeline} />
              </div>
              <div className="bg-onionwhite/40 border border-amber-200/50 rounded-xl p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-amber-700 mb-1.5">Customer Message</p>
                <p className="text-xs text-greycarmine leading-relaxed font-medium whitespace-pre-wrap">
                  {project.message || project.description || project.requirements || 'Customer ne koi message nahi diya hai.'}
                </p>
              </div>
              {project.requirements && project.requirements !== project.message && (
                <div className="bg-onionwhite/40 border border-onionwhite rounded-xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-greycarmine mb-1.5">Requirements</p>
                  <p className="text-xs text-greycarmine leading-relaxed font-medium whitespace-pre-wrap">{project.requirements}</p>
                </div>
              )}
            </>
          )}

          {tab === 'link' && (
            <>
              <div className="flex items-center justify-between bg-babyblossom/50 border border-onionwhite rounded-xl p-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-greycarmine mb-1">Current Status</p>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase border ${linkInfo.color}`}>
                    {linkInfo.label}
                  </span>
                </div>
                <ClipboardList size={20} className="text-greycarmine" />
              </div>

              <div className="bg-onionwhite/40 border border-onionwhite rounded-xl p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-greycarmine mb-1.5">Design Link{Array.isArray(project.designLinks) && project.designLinks.length > 1 ? 's' : ''} (Designer ne bheja)</p>
                {Array.isArray(project.designLinks) && project.designLinks.length > 0 ? (
                  <div className="flex flex-col gap-1.5">
                    {project.designLinks.map((link, i) => (
                      <a key={i} href={link} target="_blank" rel="noopener noreferrer" className="text-xs text-obsidianplum font-semibold underline break-all">
                        {project.designLinks.length > 1 ? `Portfolio ${i + 1}: ` : ''}{link}
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-greycarmine italic">Abhi tak designer ne koi link submit nahi kiya.</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <DetailChip icon={Calendar} label="Submitted At" value={formatDateTime(project.designLinkSubmittedAt)} />
                <DetailChip icon={Calendar} label="Reviewed At" value={formatDateTime(project.designLinkReviewedAt)} />
              </div>

              {project.designLinkStatus === 'rejected' && project.designLinkRejectReason && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-rose-700 mb-1">Admin Reject Reason</p>
                  <p className="text-xs text-rose-700 font-medium">{project.designLinkRejectReason}</p>
                </div>
              )}

              <div className="border-t border-onionwhite/60 pt-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-greycarmine mb-2">Customer ka Decision (link approve hone ke baad)</p>
                <div className="grid grid-cols-2 gap-3">
                  <DetailChip
                    icon={CheckCircle2}
                    label="Customer Decision"
                    value={project.customerDesignDecision ? project.customerDesignDecision.toUpperCase() : '—'}
                  />
                  <DetailChip icon={Calendar} label="Responded At" value={formatDateTime(project.customerDesignRespondedAt)} />
                </div>
                {project.customerDesignRejectReason && (
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 mt-3">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-rose-700 mb-1">Customer Reject Reason</p>
                    <p className="text-xs text-rose-700 font-medium">{project.customerDesignRejectReason}</p>
                  </div>
                )}
              </div>
            </>
          )}

          {tab === 'appointment' && (
            <>
              {relatedAppointments.length === 0 ? (
                <div className="text-center py-10 text-greycarmine text-xs font-semibold">
                  Is customer ka koi appointment nahi mila.
                </div>
              ) : (
                <div className="space-y-3">
                  {relatedAppointments.map(a => (
                    <div key={a._id} className="bg-onionwhite/40 border border-onionwhite rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-obsidianplum">
                          {formatDate(a.date)} · {a.time}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-babyblossom border border-onionwhite text-greycarmine">
                          {a.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-greycarmine font-medium">
                        <User size={12} /> Designer: {a.designer?.name || 'Not assigned'}
                      </div>
                      {a.note && <p className="text-xs text-greycarmine italic">Note: {a.note}</p>}
                      <p className="text-[10px] text-greycarmine/70">Booked on {formatDateTime(a.createdAt)}</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default function AdminProjects() {
  const [leads, setLeads] = useState([]);
  const [projects, setProjects] = useState([]);
  const [designers, setDesigners] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [detailProject, setDetailProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: '', type: 'success' });
  const [filter, setFilter] = useState('all');
  const token = localStorage.getItem('token');

  const authHeaders = (json = false) => ({
    Authorization: `Bearer ${token}`,
    ...(json ? { 'Content-Type': 'application/json' } : {})
  });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [lRes, dRes, pRes, aRes] = await Promise.all([
        fetch(`${BASE}/api/leads`, { headers: authHeaders() }),
        fetch(`${BASE}/api/projects/designers`, { headers: authHeaders() }).catch(() => null),
        fetch(`${BASE}/api/projects`, { headers: authHeaders() }).catch(() => null),
        fetch(`${BASE}/api/admin/appointments`, { headers: authHeaders() }).catch(() => null)
      ]);

      let lData = lRes && lRes.ok ? await lRes.json() : [];
      let dData = dRes && dRes.ok ? await dRes.json() : [];
      let pData = pRes && pRes.ok ? await pRes.json() : [];
      let aData = aRes && aRes.ok ? await aRes.json() : [];

      if (!pData || pData.length === 0) {
        const altP = await fetch(`${BASE}/api/admin/projects`, { headers: authHeaders() }).catch(() => null);
        if (altP && altP.ok) pData = await altP.json();
      }
      if (!dData || dData.length === 0) {
        const altD = await fetch(`${BASE}/api/admin/projects/designers`, { headers: authHeaders() }).catch(() => null);
        if (altD && altD.ok) dData = await altD.json();
      }

      setLeads(Array.isArray(lData) ? lData : []);
      setDesigners(Array.isArray(dData) ? dData : []);
      setProjects(Array.isArray(pData) ? pData : []);
      setAppointments(Array.isArray(aData) ? aData : []);

    } catch (err) {
      console.error("Fetch Error:", err);
      setMsg({ text: 'Could not load data. Please check Network tab.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const flash = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: 'success' }), 3000);
  };

  const handleAssign = async (leadId, designerId) => {
    try {
      const res = await fetch(`${BASE}/api/leads/${leadId}/assign`, {
        method: 'PUT',
        headers: authHeaders(true),
        body: JSON.stringify({ designerId })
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

  const handleUnassign = async (leadId) => {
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
        body: JSON.stringify({ status })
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

  const handleDelete = async (leadId) => {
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

  const handleApproveDesignLink = async (projectId) => {
    try {
      const res = await fetch(`${BASE}/api/projects/${projectId}/design-link/approve`, {
        method: 'PATCH',
        headers: authHeaders()
      });
      if (res.ok) {
        flash('Design link approved ✅');
        fetchAll();
      } else {
        const e = await res.json().catch(() => ({}));
        flash(e.message || 'Approval failed', 'error');
      }
    } catch {
      flash('Network error', 'error');
    }
  };

  const handleRejectDesignLink = async (projectId) => {
    const reason = window.prompt('Reject reason (optional)');
    try {
      const res = await fetch(`${BASE}/api/projects/${projectId}/design-link/reject`, {
        method: 'PATCH',
        headers: authHeaders(true),
        body: JSON.stringify({ reason: reason || '' })
      });
      if (res.ok) {
        flash('Design link rejected ✅');
        fetchAll();
      } else {
        const e = await res.json().catch(() => ({}));
        flash(e.message || 'Reject failed', 'error');
      }
    } catch {
      flash('Network error', 'error');
    }
  };

  // 🔥 यहाँ केवल 'pending_admin' वाले प्रोजेक्ट्स को फ़िल्टर किया जा रहा है
  const projectsPending = projects.filter(p => p.designLinkStatus === 'pending_admin');
  // 🔥 Approve ho chuke design links — alag tab me dikhane ke liye
  const projectsApproved = projects.filter(p => p.designLinkStatus === 'approved');

  const counts = {
    all: leads.length,
    new: leads.filter(l => l.status === 'new').length,
    contacted: leads.filter(l => l.status === 'contacted').length,
    assigned: leads.filter(l => l.status === 'assigned').length,
    quoted: leads.filter(l => l.status === 'quoted').length,
    converted: leads.filter(l => l.status === 'converted').length,
    pendingLinks: projectsPending.length,
    approvedLinks: projectsApproved.length
  };

  const FILTER_TABS = [
    { id: 'all', label: 'All Leads', countKey: 'all' },
    { id: 'new', label: 'New', countKey: 'new', indicator: true },
    { id: 'contacted', label: 'Contacted', countKey: 'contacted' },
    { id: 'assigned', label: 'Assigned', countKey: 'assigned' },
    { id: 'quoted', label: 'Quoted', countKey: 'quoted' },
    { id: 'converted', label: 'Converted', countKey: 'converted' },
    { id: 'pending_links', label: 'Pending Links', countKey: 'pendingLinks' },
    { id: 'approved_links', label: 'Approved Links', countKey: 'approvedLinks' }
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-3">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-obsidianplum border-t-transparent" />
        <p className="text-xs font-semibold text-greycarmine uppercase tracking-widest animate-pulse">Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-2 py-6 space-y-8 text-obsidianplum">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-onionwhite/80 pb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-greycarmine uppercase mb-1">
            <Sparkles size={12} className="text-greycarmine" /> Admin
          </div>
          <h1 className="text-2xl text-obsidianplum font-bold tracking-tight">Leads & Projects</h1>
          <p className="text-sm text-greycarmine mt-0.5 font-medium">Assign designers and track lead status — directly.</p>
        </div>
        <button 
          onClick={fetchAll} 
          className="flex items-center gap-2 px-4 py-2.5 border border-onionwhite hover:border-obsidianplum bg-babyblossom text-greycarmine hover:text-obsidianplum rounded-xl text-xs font-bold shadow-sm transition-all duration-200"
        >
          <RefreshCw size={13} className="text-greycarmine" /> Refresh
        </button>
      </div>

      {msg.text && (
        <div className={`px-4 py-3.5 rounded-xl text-xs font-semibold border shadow-sm ${msg.type === 'error' ? 'bg-rose-50 text-rose-800 border-rose-200' : 'bg-obsidianplum text-white border-obsidianplum'}`}>
          {msg.text}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 border-b border-onionwhite scrollbar-none">
        {FILTER_TABS.map(tab => {
          const isActive = filter === tab.id;
          return (
            <button 
              key={tab.id} 
              onClick={() => setFilter(tab.id)} 
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 border whitespace-nowrap shrink-0 ${
                isActive 
                  ? 'bg-obsidianplum text-white border-obsidianplum shadow-sm' 
                  : tab.id === 'pending_links' && counts.pendingLinks > 0
                    ? 'bg-amber-500/10 text-amber-700 border-amber-200 hover:bg-amber-50 animate-pulse'
                    : 'bg-babyblossom text-greycarmine border-onionwhite/60 hover:text-obsidianplum hover:border-onionwhite'
              }`}
            >
              {tab.indicator && !isActive && counts.new > 0 && <span className="w-1.5 h-1.5 bg-onionwhite rounded-full animate-pulse" />}
              <span>{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                isActive 
                  ? 'bg-babyblossom/10 text-white' 
                  : tab.id === 'pending_links' 
                    ? 'bg-amber-500/20 text-amber-800' 
                    : 'bg-onionwhite text-greycarmine'
              }`}>
                {counts[tab.countKey]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Conditional Rendering */}
      {filter === 'pending_links' ? (
        <div className="space-y-4">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-greycarmine flex items-center gap-2">
            Pending Links to Review: {projectsPending.length}
          </h2>
          
          <div className="space-y-4">
            {/* 🔥 यहाँ अब सिर्फ filtered projectsPending मैप हो रहे हैं */}
            {projectsPending.map(p => (
              <div key={p._id} className="bg-babyblossom rounded-2xl border border-onionwhite/60 p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-onionwhite/40 pb-4 mb-4">
                  <div>
                    <h3 className="font-bold text-obsidianplum text-base">
                      {p.customer?.name || p.name || 'Untitled Project'}
                    </h3>
                    <p className="text-xs font-mono mt-1 text-greycarmine">
                      Status: <span className="bg-amber-50 text-amber-800 px-2 py-0.5 rounded font-bold border border-amber-100 uppercase tracking-wider text-[10px]">Pending Approval</span>
                    </p>
                  </div>
                  
                  <div className="flex gap-2 shrink-0">
                    <button 
                      onClick={() => setDetailProject(p)} 
                      className="px-4 py-2 rounded-xl bg-white border border-onionwhite hover:border-obsidianplum text-greycarmine hover:text-obsidianplum text-xs font-bold shadow-sm transition cursor-pointer flex items-center gap-1.5"
                    >
                      <Eye size={13} /> View Details
                    </button>
                    <button 
                      onClick={() => handleApproveDesignLink(p._id)} 
                      className="px-4 py-2 rounded-xl bg-obsidianplum hover:bg-greycarmine text-white text-xs font-bold shadow-sm transition cursor-pointer"
                    >
                      Approve & Publish
                    </button>
                    <button 
                      onClick={() => handleRejectDesignLink(p._id)} 
                      className="px-4 py-2 rounded-xl bg-white border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-bold transition cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>

                <div className="bg-onionwhite/40 border border-amber-200/50 rounded-xl p-4 flex flex-col gap-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-amber-700 flex items-center gap-1.5">
                    <Link2 size={12} /> Submitted Design Link{Array.isArray(p.designLinks) && p.designLinks.length > 1 ? 's' : ''}
                  </p>
                  {Array.isArray(p.designLinks) && p.designLinks.length > 0 ? (
                    <div className="flex flex-col gap-1.5">
                      {p.designLinks.map((link, i) => (
                        <a 
                          key={i}
                          href={link} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-xs text-obsidianplum font-semibold underline hover:text-greycarmine break-all"
                        >
                          {p.designLinks.length > 1 ? `Portfolio ${i + 1}: ` : ''}{link}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-greycarmine italic">No link available</p>
                  )}
                </div>
              </div>
            ))}

            {projectsPending.length === 0 && (
              <div className="bg-babyblossom/50 rounded-2xl p-12 text-center border border-dashed border-onionwhite flex flex-col items-center justify-center space-y-2">
                <Link2 size={24} className="text-greycarmine" />
                <p className="text-greycarmine text-sm font-semibold">No pending design links to review.</p>
              </div>
            )}
          </div>
        </div>
      ) : filter === 'approved_links' ? (
        <div className="space-y-4">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-greycarmine flex items-center gap-2">
            Approved Links: {projectsApproved.length}
          </h2>

          <div className="space-y-4">
            {projectsApproved.map(p => (
              <div key={p._id} className="bg-babyblossom rounded-2xl border border-onionwhite/60 p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-onionwhite/40 pb-4 mb-4">
                  <div>
                    <h3 className="font-bold text-obsidianplum text-base">
                      {p.customer?.name || p.name || 'Untitled Project'}
                    </h3>
                    <p className="text-xs font-mono mt-1 text-greycarmine flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600" />
                      <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold border border-emerald-100 uppercase tracking-wider text-[10px]">Approved</span>
                      <span className="text-greycarmine/70">· Reviewed {formatDate(p.designLinkReviewedAt)}</span>
                    </p>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <button 
                      onClick={() => setDetailProject(p)} 
                      className="px-4 py-2 rounded-xl bg-white border border-onionwhite hover:border-obsidianplum text-greycarmine hover:text-obsidianplum text-xs font-bold shadow-sm transition cursor-pointer flex items-center gap-1.5"
                    >
                      <Eye size={13} /> View Details
                    </button>
                  </div>
                </div>

                <div className="bg-emerald-50/40 border border-emerald-200/50 rounded-xl p-4 flex flex-col gap-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 flex items-center gap-1.5">
                    <Link2 size={12} /> Approved Design Link
                  </p>
                  {p.designLink ? (
                    <a 
                      href={p.designLink} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-xs text-obsidianplum font-semibold underline hover:text-greycarmine break-all"
                    >
                      {p.designLink}
                    </a>
                  ) : (
                    <p className="text-xs text-greycarmine italic">No link available</p>
                  )}
                </div>
              </div>
            ))}

            {projectsApproved.length === 0 && (
              <div className="bg-babyblossom/50 rounded-2xl p-12 text-center border border-dashed border-onionwhite flex flex-col items-center justify-center space-y-2">
                <CheckCircle2 size={24} className="text-greycarmine" />
                <p className="text-greycarmine text-sm font-semibold">Abhi tak koi design link approve nahi hua hai.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        (filter === 'all' ? leads : leads.filter(l => l.status === filter)).length === 0 ? (
          <div className="bg-babyblossom/50 rounded-2xl p-16 text-center border border-dashed border-onionwhite flex flex-col items-center justify-center space-y-2">
            <ShieldAlert size={24} className="text-greycarmine" />
            <p className="text-greycarmine text-sm font-semibold">No leads in this category</p>
          </div>
        ) : (
          <div className="space-y-5">
            {(filter === 'all' ? leads : leads.filter(l => l.status === filter)).map(lead => (
              <LeadCard 
                key={lead._id} 
                lead={lead} 
                designers={designers} 
                onAssign={handleAssign} 
                onUnassign={handleUnassign} 
                onStatus={handleStatus} 
                onDelete={handleDelete} 
              />
            ))}
          </div>
        )
      )}

      {detailProject && (
        <ProjectDetailsModal
          project={detailProject}
          appointments={appointments}
          onClose={() => setDetailProject(null)}
        />
      )}
    </div>
  );
}