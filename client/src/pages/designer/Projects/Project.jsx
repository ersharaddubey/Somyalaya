import React, { useEffect, useState } from 'react';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

function DesignLinkStatusBadge({ status }) {
  const map = {
    none: null,
    pending_admin: { label: '⏳ Admin Review Pending', cls: 'bg-white/5 border-border-glass-subtle text-white/60' },
    approved: { label: '✓ Approved by Admin', cls: 'bg-glass-leads border-border-glass-light text-white' },
    rejected: { label: '✕ Rejected by Admin', cls: 'bg-red-500/10 border-red-500/30 text-red-400' }
  };
  const info = map[status];
  if (!info) return null;
  return (
    <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-md border shrink-0 ${info.cls}`}>
      {info.label}
    </span>
  );
}

function CustomerDecisionBadge({ decision }) {
  if (decision === 'approved') {
    return (
      <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-md border shrink-0 bg-glass-leads border-border-glass-light text-white">
        ★ Customer Approved
      </span>
    );
  }
  if (decision === 'rejected') {
    return (
      <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-md border shrink-0 bg-red-500/10 border-red-500/30 text-red-400">
        Customer Rejected
      </span>
    );
  }
  return (
    <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-md border shrink-0 bg-white/5 border-border-glass-subtle text-white/60">
      Waiting on Customer
    </span>
  );
}

function CustomerRejectReason({ project }) {
  if (project.customerDesignDecision !== 'rejected' || !project.customerDesignRejectReason) return null;
  return (
    <div className="mt-2 bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2">
      <p className="text-[10px] font-black uppercase tracking-widest text-red-400 mb-0.5">Customer ne kyu reject kiya:</p>
      <p className="text-xs text-white/70 leading-relaxed">{project.customerDesignRejectReason}</p>
    </div>
  );
}

function DesignLinkForm({ project, onSubmit, submitting }) {
  const [link, setLink] = useState('');
  const status = project.designLinkStatus || 'none';

  const canEdit = status === 'none' || status === 'rejected';

  if (!canEdit) {
    return (
      <div className="mt-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <a
            href={project.designLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold px-3 py-1.5 bg-white/5 border border-border-glass-subtle rounded-xl text-white/80 hover:text-white hover:border-white/30 transition-colors truncate max-w-full"
          >
            🔗 {project.designLink}
          </a>
          <DesignLinkStatusBadge status={status} />
          {status === 'approved' && <CustomerDecisionBadge decision={project.customerDesignDecision} />}
        </div>
        {status === 'approved' && <CustomerRejectReason project={project} />}
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-2">
      {status === 'rejected' && project.designLinkRejectReason && (
        <p className="text-xs text-red-400 font-medium">
          Admin ne reject kiya: {project.designLinkRejectReason}
        </p>
      )}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="url"
          value={link}
          onChange={e => setLink(e.target.value)}
          placeholder="Apna design link paste karein (e.g. https://...)"
          className="flex-1 text-xs font-medium px-3 py-2 bg-white/5 border border-border-border-glass-subtle rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/40"
        />
        <button
          type="button"
          disabled={submitting || !link.trim()}
          onClick={() => onSubmit(project._id, link)}
          className={`text-xs font-black uppercase tracking-widest px-4 py-2 rounded-xl border transition-all duration-200 shrink-0 ${
            submitting || !link.trim()
              ? 'opacity-40 cursor-not-allowed bg-white/5 border-border-glass-subtle text-white/40'
              : 'bg-white text-[#152530] border-white hover:bg-white/90 cursor-pointer'
          }`}
        >
          {submitting ? 'Submitting...' : 'Submit Link'}
        </button>
      </div>
    </div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [linkSubmitting, setLinkSubmitting] = useState(null);
  const token = localStorage.getItem('token');
  const headers = {
    Authorization: `Bearer ${token}`
  };

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      fetch(`${BASE}/api/designer/projects`, { headers }).then(r => r.json()).catch(() => []),
      fetch(`${BASE}/api/designer/leads`, { headers }).then(r => r.json()).catch(() => [])
    ]).then(([projectsData, leadsData]) => {
      setProjects(Array.isArray(projectsData) ? projectsData : []);
      setLeads(Array.isArray(leadsData) ? leadsData : []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAccept = async id => {
    if (!!actionLoading) return;
    setActionLoading(id + '_accept');
    try {
      const res = await fetch(`${BASE}/api/designer/leads/${id}/accept`, {
        method: 'PATCH',
        headers
      });
      if (!res.ok) throw new Error();
      fetchData();
    } catch {
      alert('Kuch galat hua, dobara try karo');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async id => {
    if (!!actionLoading) return;
    if (!window.confirm('Kya aap yeh lead reject karna chahte hain?')) return;
    setActionLoading(id + '_reject');
    try {
      const res = await fetch(`${BASE}/api/designer/leads/${id}/reject`, {
        method: 'PATCH',
        headers
      });
      if (!res.ok) throw new Error();
      fetchData();
    } catch {
      alert('Kuch galat hua, dobara try karo');
    } finally {
      setActionLoading(null);
    }
  };

  // 🔥 यहाँ एंडपॉइंट को बैकएंड के submitDesignLink से मैच किया गया है
  const handleSubmitDesignLink = async (projectId, link) => {
    if (linkSubmitting) return;
    setLinkSubmitting(projectId);

    try {
      // आपके designerController के मुताबिक एंडपॉइंट /api/designer/projects/:id/submit-design-link होना चाहिए 
      // या जो भी आपने अपने designerRoutes में इस फंक्शन के लिए डिफाइन किया है
      const res = await fetch(`${BASE}/api/designer/projects/${projectId}/submit-design-link`, {
        method: 'PATCH',
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ link: link.trim() })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || 'Submit fail ho gaya');
      }

      alert(data.message || 'Design link submit ho gaya!');
      fetchData(); 

    } catch (err) {
      alert(err.message || 'Kuch galat hua. Dobara try karo.');
    } finally {
      setLinkSubmitting(null);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-t border-t-white/60 border-white/10" />
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {leads.length > 0 && (
        <div>
          <h2 className="text-sm font-black uppercase tracking-[0.3em] text-white/50 mb-4 flex items-center gap-2">
            📥 New Leads
            <span className="text-[10px] bg-glass-slider border border-border-glass-light text-white px-2 py-0.5 rounded-md font-black">
              {leads.length}
            </span>
          </h2>
          <div className="space-y-4">
            {leads.map(lead => (
              <div key={lead._id} className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl p-5 shadow-glass-depth transition-all duration-200 hover:-translate-y-0.5">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div className="flex-1">
                    <h3 className="text-base font-black uppercase tracking-wide text-white">{lead.name}</h3>
                    {lead.scope && <p className="text-xs text-white/60 font-medium mt-1 uppercase tracking-wider">{lead.scope}</p>}
                    <div className="flex gap-2 mt-4 flex-wrap">
                      {lead.phone && <span className="text-xs font-semibold px-3 py-1.5 bg-white/5 border border-border-glass-subtle rounded-xl text-white/80">📞 +91 {lead.phone}</span>}
                      {lead.city && <span className="text-xs font-semibold px-3 py-1.5 bg-white/5 border border-border-glass-subtle rounded-xl text-white/80">📍 {lead.city}</span>}
                      {lead.budget && <span className="text-xs font-semibold px-3 py-1.5 bg-glass-slider border border-border-glass-light text-white">💰 {lead.budget}</span>}
                      {lead.propertyType && <span className="text-xs font-semibold px-3 py-1.5 bg-white/5 border border-border-glass-subtle rounded-xl text-white/80">🏠 {lead.propertyType}</span>}
                      {lead.timeline && <span className="text-xs font-semibold px-3 py-1.5 bg-white/5 border border-border-glass-subtle rounded-xl text-white/80">⏱ {lead.timeline}</span>}
                    </div>
                  </div>
                  
                  <div className="flex sm:flex-col gap-2 shrink-0 w-full sm:w-auto">
                    <div role="button" tabIndex={0} onClick={() => handleAccept(lead._id.toString())} onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') handleAccept(lead._id.toString());
                    }} className={`flex-1 sm:flex-none text-center px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all duration-200 cursor-pointer select-none ${!!actionLoading ? 'opacity-40 cursor-not-allowed bg-white/5 border-border-glass-subtle text-white/40' : 'bg-white text-[#152530] border-white hover:bg-white/90 shadow-glass-depth'}`}>
                      {actionLoading === lead._id + '_accept' ? 'Processing...' : '✓ Accept'}
                    </div>
                    
                    <div role="button" tabIndex={0} onClick={() => handleReject(lead._id.toString())} onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') handleReject(lead._id.toString());
                    }} className={`flex-1 sm:flex-none text-center px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all duration-200 cursor-pointer select-none ${!!actionLoading ? 'opacity-40 cursor-not-allowed bg-white/5 border-border-glass-subtle text-white/40' : 'bg-white/5 text-red-400 border-border-glass-subtle hover:bg-red-500/10 hover:border-red-500/30'}`}>
                      {actionLoading === lead._id + '_reject' ? '...' : '✕ Reject'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-sm font-black uppercase tracking-[0.3em] text-white/50 mb-4">
          Active Projects
        </h2>
        {projects.length === 0 ? (
          <div className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl p-10 text-center shadow-sm">
            <p className="text-white/40 text-sm font-black uppercase tracking-wider">No projects assigned yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map(p => (
              <div key={p._id} className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl p-5 shadow-glass-depth transition-all duration-200 hover:-translate-y-0.5">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-black uppercase tracking-wide text-white">{p.name}</h3>
                    {p.description && <p className="text-xs text-white/60 font-medium mt-1 leading-relaxed max-w-2xl">{p.description}</p>}
                    <div className="flex gap-2 mt-4 flex-wrap">
                      {p.city && <span className="text-xs font-semibold px-3 py-1.5 bg-white/5 border border-border-glass-subtle rounded-xl text-white/80">📍 {p.city}</span>}
                      {p.budget && <span className="text-xs font-semibold px-3 py-1.5 bg-glass-slider border border-border-glass-light text-white">💰 {p.budget}</span>}
                      {p.category && <span className="text-xs font-semibold px-3 py-1.5 bg-white/5 border border-border-glass-subtle rounded-xl text-white/80">🏠 {p.category}</span>}
                      {p.timeline && <span className="text-xs font-semibold px-3 py-1.5 bg-white/5 border border-border-glass-subtle rounded-xl text-white/80">⏱ {p.timeline}</span>}
                    </div>

                    <DesignLinkForm
                      project={p}
                      submitting={linkSubmitting === p._id}
                      onSubmit={handleSubmitDesignLink}
                    />
                  </div>
                  
                  <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-md border shrink-0 ${p.status === 'completed' ? 'bg-glass-leads border-border-glass-light text-white' : p.status === 'in-progress' ? 'bg-glass-projects border-border-glass-subtle text-white/90' : 'bg-white/5 border-border-glass-subtle text-white/60'}`}>
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}