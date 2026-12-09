import React, { useEffect, useState } from 'react';
import { 
  Phone, Mail, MapPin, IndianRupee, Clock, MessageSquare, 
  UserCheck, ChevronDown, Trash2, RefreshCw, Briefcase, 
  Calendar, ShieldAlert, Sparkles, Home, Link2, X, 
  Eye, CheckCircle2, User, ClipboardList
} from 'lucide-react';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const STATUS_CONFIG = {
  new: { label: 'New Lead', color: '  ', dot: ' ' },
  contacted: { label: 'Contacted', color: 'bg-surface  ', dot: 'bg-surface ' },
  assigned: { label: 'Designer Assigned', color: '  ', dot: ' ' },
  quoted: { label: 'Quoted', color: '  ', dot: ' ' },
  converted: { label: 'Converted', color: '  ', dot: ' ' },
  dropped: { label: 'Dropped', color: 'bg-surface  ', dot: 'bg-surface ' }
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
    <div className={`${size} rounded-lg   flex items-center justify-center text-[10px] font-bold tracking-wider shadow-sm shrink-0`}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
};

const DetailChip = ({ icon: Icon, label, value }) => {
  if (!value) return null;
  return (
    <div className="flex items-center gap-3 rounded-xl border px-4 py-3 group transition-all duration-200">
      <div className="p-2 rounded-lg border group-hover:shadow-sm transition-all shrink-0">
        <Icon size={13} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-widest mb-0.5">{label}</p>
        <p className="text-xs font-semibold truncate">{value}</p>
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
    <div className="rounded-2xl border shadow-sm hover:shadow-md transition-all duration-300 overflow-visible">
      {/* Header */}
      <div className="border-b px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="font-bold text-base tracking-tight">{r.name || 'Unknown Customer'}</h3>
            <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md">{r.source || 'Website'}</span>
            {r.whatsapp && <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md">WhatsApp ✓</span>}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium">
            {r.phone && <span className="flex items-center gap-1.5"><Phone size={12} className="" /> +91 {r.phone}</span>}
            {r.email && <span className="flex items-center gap-1.5 truncate max-w-[200px]"><Mail size={12} className="" /> {r.email}</span>}
            {r.city && <span className="flex items-center gap-1.5"><MapPin size={12} className="" /> {r.city}</span>}
            {r.propertyType && <span className="flex items-center gap-1.5"><Home size={12} className="" /> {r.propertyType}</span>}
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border ${STATUS_CONFIG[r.status]?.color || 'bg-surface '}`}>
            <span className={`w-1.5 h-1.5 rounded-full ring-4 ${STATUS_CONFIG[r.status]?.dot || 'bg-surface'}`} />
            {STATUS_CONFIG[r.status]?.label || r.status}
          </span>
          <button onClick={() => onDelete(r._id)} className="p-2 rounded-xl transition-all border border-transparent">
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
          <div className="bg-surface border rounded-xl p-4 flex gap-3">
            <MessageSquare size={14} className="mt-0.5 shrink-0" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest mb-0.5">Scope</p>
              <p className="text-xs leading-relaxed font-medium">{r.scope}</p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="border-t px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Assign Designer */}
          <div className="relative">
            <button 
              onClick={() => { setAssignOpen(!assignOpen); setStatusOpen(false); }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold shadow-sm transition-all duration-200 ${designer ? '   ' : '   '}`}
            >
              <UserCheck size={13} />
              <span>{designer ? designer.name : 'Assign Designer'}</span>
              <ChevronDown size={12} className={`opacity-60 transition-transform ${assignOpen ? 'rotate-180' : ''}`} />
            </button>

            {assignOpen && (
              <>
                <div className="fixed inset-0 bg-ink/60 z-10" onClick={() => setAssignOpen(false)} />
                <div className="absolute left-0 top-full mt-2 w-64 border rounded-xl shadow-xl z-20 overflow-hidden max-h-80 overflow-y-auto">
                  <div className="p-1.5 space-y-0.5">
                    <p className="text-[9px] uppercase font-bold tracking-widest px-2.5 py-1.5">Select Designer</p>
                    {designer && (
                      <button onClick={() => { onUnassign(r._id); setAssignOpen(false); }} className="w-full text-left px-2.5 py-2 text-xs font-semibold rounded-lg">
                        Remove Designer
                      </button>
                    )}
                    <div className="border-t my-1" />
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
                          className={`w-full text-left px-2.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 ${designer?._id === d._id ? 'bg-surface ' : ''}`}
                        >
                          <DesignerAvatar name={d.name} />
                          <div className="flex-1 min-w-0">
                            <span className="block truncate">{d.name}</span>
                            {(d.city || tag) && <span className="block text-[9px] font-normal truncate">{d.city}{tag ? ` · ${tag}` : ''}</span>}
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
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold shadow-sm transition-all duration-200"
            >
              <Briefcase size={13} className="" />
              <span>Update Status</span>
              <ChevronDown size={12} className={`opacity-60 transition-transform ${statusOpen ? 'rotate-180' : ''}`} />
            </button>

            {statusOpen && (
              <div className="absolute left-0 top-full mt-2 w-52 border rounded-xl shadow-xl z-20 overflow-hidden">
                <div className="p-1.5 space-y-0.5">
                  <p className="text-[9px] uppercase font-bold tracking-widest px-2.5 py-1.5">Set Status</p>
                  {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                    <button 
                      key={key} 
                      onClick={() => { onStatus(r._id, key); setStatusOpen(false); }}
                      className={`w-full text-left px-2.5 py-2 text-xs font-semibold rounded-lg flex items-center gap-2.5 ${r.status === key ? ' ' : ' '}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${r.status === key ? '' : cfg.dot.split(' ')[0]}`} />
                      {cfg.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {designer && (
          <div className="flex items-center gap-2 text-[11px] font-semibold">
            <DesignerAvatar name={designer.name} size="w-5 h-5" />
            <span>{designer.name}</span>
            {r.assignedAt && <span className="">· {formatDate(r.assignedAt)}</span>}
          </div>
        )}
      </div>
    </div>
  );
};

const DESIGN_LINK_STATUS_LABEL = {
  none: { label: 'Not Submitted', color: 'bg-surface  ' },
  pending_admin: { label: 'Pending Approval', color: '  ' },
  approved: { label: 'Approved', color: '  ' },
  rejected: { label: 'Rejected', color: '  ' }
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 ">
      <div className="rounded-2xl border shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
          <div>
            <h3 className="font-bold text-base">{customer.name || project.name || 'Project Details'}</h3>
            <p className="text-xs font-medium">{customer.email || project.email || '—'}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-surface transition-all">
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 px-6 pt-4 border-b shrink-0">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-t-xl text-xs font-bold transition-all border-b-2 ${
                tab === t.id ? ' ' : 'border-transparent  '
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
              <div className="bg-surface border rounded-xl p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5">Customer Message</p>
                <p className="text-xs leading-relaxed font-medium whitespace-pre-wrap">
                  {project.message || project.description || project.requirements || 'The customer has not given any message.'}
                </p>
              </div>
              {project.requirements && project.requirements !== project.message && (
                <div className="bg-surface border rounded-xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5">Requirements</p>
                  <p className="text-xs leading-relaxed font-medium whitespace-pre-wrap">{project.requirements}</p>
                </div>
              )}
            </>
          )}

          {tab === 'link' && (
            <>
              <div className="flex items-center justify-between border rounded-xl p-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-1">Current Status</p>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase border ${linkInfo.color}`}>
                    {linkInfo.label}
                  </span>
                </div>
                <ClipboardList size={20} className="" />
              </div>

              <div className="bg-surface border rounded-xl p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5">Design Link{Array.isArray(project.designLinks) && project.designLinks.length > 1 ? 's' : ''} (Designer ne bheja)</p>
                {Array.isArray(project.designLinks) && project.designLinks.length > 0 ? (
                  <div className="flex flex-col gap-1.5">
                    {project.designLinks.map((link, i) => (
                      <a key={i} href={link} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold underline break-all">
                        {project.designLinks.length > 1 ? `Portfolio ${i + 1}: ` : ''}{link}
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs italic">The designer has not submitted any link yet.</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <DetailChip icon={Calendar} label="Submitted At" value={formatDateTime(project.designLinkSubmittedAt)} />
                <DetailChip icon={Calendar} label="Reviewed At" value={formatDateTime(project.designLinkReviewedAt)} />
              </div>

              {project.designLinkStatus === 'rejected' && project.designLinkRejectReason && (
                <div className="border rounded-xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-1">Admin Reject Reason</p>
                  <p className="text-xs font-medium">{project.designLinkRejectReason}</p>
                </div>
              )}

              <div className="border-t pt-4">
                <p className="text-[10px] font-bold uppercase tracking-widest mb-2">Customer ka Decision (link approve hone ke baad)</p>
                <div className="grid grid-cols-2 gap-3">
                  <DetailChip
                    icon={CheckCircle2}
                    label="Customer Decision"
                    value={project.customerDesignDecision ? project.customerDesignDecision.toUpperCase() : '—'}
                  />
                  <DetailChip icon={Calendar} label="Responded At" value={formatDateTime(project.customerDesignRespondedAt)} />
                </div>
                {project.customerDesignRejectReason && (
                  <div className="border rounded-xl p-4 mt-3">
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-1">Customer Reject Reason</p>
                    <p className="text-xs font-medium">{project.customerDesignRejectReason}</p>
                  </div>
                )}
              </div>
            </>
          )}

          {tab === 'appointment' && (
            <>
              {relatedAppointments.length === 0 ? (
                <div className="text-center py-10 text-xs font-semibold">
                  No appointment found for this customer.
                </div>
              ) : (
                <div className="space-y-3">
                  {relatedAppointments.map(a => (
                    <div key={a._id} className="bg-surface border rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">
                          {formatDate(a.date)} · {a.time}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md border">
                          {a.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-medium">
                        <User size={12} /> Designer: {a.designer?.name || 'Not assigned'}
                      </div>
                      {a.note && <p className="text-xs italic">Note: {a.note}</p>}
                      <p className="text-[10px]">Booked on {formatDateTime(a.createdAt)}</p>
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
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-t-transparent" />
        <p className="text-xs font-semibold uppercase tracking-widest animate-pulse">Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-2 py-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase mb-1">
            <Sparkles size={12} className="" /> Admin
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Leads & Projects</h1>
          <p className="text-sm mt-0.5 font-medium">Assign designers and track lead status — directly.</p>
        </div>
        <button 
          onClick={fetchAll} 
          className="flex items-center gap-2 px-4 py-2.5 border rounded-xl text-xs font-bold shadow-sm transition-all duration-200"
        >
          <RefreshCw size={13} className="" /> Refresh
        </button>
      </div>

      {msg.text && (
        <div className={`px-4 py-3.5 rounded-xl text-xs font-semibold border shadow-sm ${msg.type === 'error' ? '  ' : '  '}`}>
          {msg.text}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 border-b scrollbar-none">
        {FILTER_TABS.map(tab => {
          const isActive = filter === tab.id;
          return (
            <button 
              key={tab.id} 
              onClick={() => setFilter(tab.id)} 
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 border whitespace-nowrap shrink-0 ${
                isActive 
                  ? '   shadow-sm' 
                  : tab.id === 'pending_links' && counts.pendingLinks > 0
                    ? '    animate-pulse'
                    : '    '
              }`}
            >
              {tab.indicator && !isActive && counts.new > 0 && <span className="w-1.5 h-1.5 bg-surface rounded-full animate-pulse" />}
              <span>{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                isActive 
                  ? ' ' 
                  : tab.id === 'pending_links' 
                    ? ' ' 
                    : 'bg-surface '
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
          <h2 className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2">
            Pending Links to Review: {projectsPending.length}
          </h2>
          
          <div className="space-y-4">
            {/* 🔥 यहाँ अब सिर्फ filtered projectsPending मैप हो रहे हैं */}
            {projectsPending.map(p => (
              <div key={p._id} className="rounded-2xl border p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 mb-4">
                  <div>
                    <h3 className="font-bold text-base">
                      {p.customer?.name || p.name || 'Untitled Project'}
                    </h3>
                    <p className="text-xs font-mono mt-1">
                      Status: <span className="px-2 py-0.5 rounded font-bold border uppercase tracking-wider text-[10px]">Pending Approval</span>
                    </p>
                  </div>
                  
                  <div className="flex gap-2 shrink-0">
                    <button 
                      onClick={() => setDetailProject(p)} 
                      className="px-4 py-2 rounded-xl bg-surface border text-xs font-bold shadow-sm transition cursor-pointer flex items-center gap-1.5"
                    >
                      <Eye size={13} /> View Details
                    </button>
                    <button 
                      onClick={() => handleApproveDesignLink(p._id)} 
                      className="px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition cursor-pointer"
                    >
                      Approve & Publish
                    </button>
                    <button 
                      onClick={() => handleRejectDesignLink(p._id)} 
                      className="px-4 py-2 rounded-xl bg-surface border text-xs font-bold transition cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>

                <div className="bg-surface border rounded-xl p-4 flex flex-col gap-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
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
                          className="text-xs font-semibold underline break-all"
                        >
                          {p.designLinks.length > 1 ? `Portfolio ${i + 1}: ` : ''}{link}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs italic">No link available</p>
                  )}
                </div>
              </div>
            ))}

            {projectsPending.length === 0 && (
              <div className="rounded-2xl p-12 text-center border border-dashed flex flex-col items-center justify-center space-y-2">
                <Link2 size={24} className="" />
                <p className="text-sm font-semibold">No pending design links to review.</p>
              </div>
            )}
          </div>
        </div>
      ) : filter === 'approved_links' ? (
        <div className="space-y-4">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2">
            Approved Links: {projectsApproved.length}
          </h2>

          <div className="space-y-4">
            {projectsApproved.map(p => (
              <div key={p._id} className="rounded-2xl border p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 mb-4">
                  <div>
                    <h3 className="font-bold text-base">
                      {p.customer?.name || p.name || 'Untitled Project'}
                    </h3>
                    <p className="text-xs font-mono mt-1 flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="" />
                      <span className="px-2 py-0.5 rounded font-bold border uppercase tracking-wider text-[10px]">Approved</span>
                      <span className="">· Reviewed {formatDate(p.designLinkReviewedAt)}</span>
                    </p>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <button 
                      onClick={() => setDetailProject(p)} 
                      className="px-4 py-2 rounded-xl bg-surface border text-xs font-bold shadow-sm transition cursor-pointer flex items-center gap-1.5"
                    >
                      <Eye size={13} /> View Details
                    </button>
                  </div>
                </div>

                <div className="border rounded-xl p-4 flex flex-col gap-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                    <Link2 size={12} /> Approved Design Link
                  </p>
                  {p.designLink ? (
                    <a 
                      href={p.designLink} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-xs font-semibold underline break-all"
                    >
                      {p.designLink}
                    </a>
                  ) : (
                    <p className="text-xs italic">No link available</p>
                  )}
                </div>
              </div>
            ))}

            {projectsApproved.length === 0 && (
              <div className="rounded-2xl p-12 text-center border border-dashed flex flex-col items-center justify-center space-y-2">
                <CheckCircle2 size={24} className="" />
                <p className="text-sm font-semibold">hai.	No design link has been approved yet.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        (filter === 'all' ? leads : leads.filter(l => l.status === filter)).length === 0 ? (
          <div className="rounded-2xl p-16 text-center border border-dashed flex flex-col items-center justify-center space-y-2">
            <ShieldAlert size={24} className="" />
            <p className="text-sm font-semibold">No leads in this category</p>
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