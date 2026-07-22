import React, { useEffect, useState } from 'react';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

function DesignLinkStatusBadge({ status }) {
  const map = {
    none: null,
    pending_admin: { label: '⏳ Admin Review Pending', cls: 'bg-card  ' },
    approved: { label: '✓ Approved by Admin', cls: 'bg-card  ' },
    rejected: { label: '✕ Rejected by Admin', cls: '  ' }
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
      <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-md border shrink-0 bg-card">
        ★ Customer Approved
      </span>
    );
  }
  if (decision === 'rejected') {
    return (
      <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-md border shrink-0">
        Customer Rejected
      </span>
    );
  }
  return (
    <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-md border shrink-0 bg-card">
      Waiting on Customer
    </span>
  );
}

function CustomerRejectReason({ project }) {
  if (project.customerDesignDecision !== 'rejected' || !project.customerDesignRejectReason) return null;
  return (
    <div className="mt-2 border rounded-lg px-3 py-2">
      <p className="text-[10px] font-black uppercase tracking-widest mb-0.5">Customer ne kyu reject kiya:</p>
      <p className="text-xs leading-relaxed">{project.customerDesignRejectReason}</p>
    </div>
  );
}

function SubmittedLinksList({ links }) {
  const list = Array.isArray(links) ? links.filter(Boolean) : [];
  if (list.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5">
      {list.map((link, i) => (
        <a
          key={i}
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold px-3 py-1.5 bg-card border rounded-xl transition-colors truncate max-w-full"
        >
          🔗 {list.length > 1 ? `Portfolio ${i + 1}: ` : ''}{link}
        </a>
      ))}
    </div>
  );
}

function MultiLinkForm({ onSubmit, submitting, buttonLabel }) {
  const [links, setLinks] = useState(['']);

  const updateLink = (i, value) => {
    setLinks(prev => prev.map((l, idx) => (idx === i ? value : l)));
  };

  const addLink = () => setLinks(prev => [...prev, '']);

  const removeLink = i => {
    setLinks(prev => prev.filter((_, idx) => idx !== i));
  };

  const cleanedLinks = links.map(l => l.trim()).filter(Boolean);

  return (
    <div className="space-y-2">
      {links.map((link, i) => (
        <div key={i} className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={link}
            onChange={e => updateLink(i, e.target.value)}
            placeholder={`Portfolio link ${links.length > 1 ? i + 1 : ''} paste karein (e.g. https://...)`}
            className="flex-1 text-xs font-medium px-3 py-2 bg-card border rounded-xl focus:outline-none"
          />
          <div className="flex gap-2 shrink-0">
            {links.length > 1 && (
              <button
                type="button"
                onClick={() => removeLink(i)}
                className="text-xs font-black px-3 py-2 rounded-xl border bg-card transition-colors"
                aria-label="Remove link"
              >
                ✕
              </button>
            )}
            {i === links.length - 1 && (
              <button
                type="button"
                onClick={addLink}
                className="text-xs font-black px-3 py-2 rounded-xl border bg-card transition-colors"
                aria-label="Add another link"
              >
                +
              </button>
            )}
          </div>
        </div>
      ))}
      <button
        type="button"
        disabled={submitting || cleanedLinks.length === 0}
        onClick={() => onSubmit(cleanedLinks)}
        className={`w-full sm:w-auto text-xs font-black uppercase tracking-widest px-4 py-2 rounded-xl border transition-all duration-200 ${
          submitting || cleanedLinks.length === 0
            ? 'opacity-40 cursor-not-allowed bg-card  '
            : 'bg-card   bg-card cursor-pointer'
        }`}
      >
        {submitting ? 'Submitting...' : (buttonLabel || 'Submit Link')}
      </button>
    </div>
  );
}

function DesignLinkForm({ project, onSubmit, submitting }) {
  const status = project.designLinkStatus || 'none';
  const customerRejected = status === 'approved' && project.customerDesignDecision === 'rejected';

  // customerRejected: link admin se approve tha lekin customer ne mana kar diya —
  // designer ko yahan doosra/naya portfolio bhejne ka mauka milta hai
  const canEdit = status === 'none' || status === 'rejected' || customerRejected;

  if (!canEdit) {
    return (
      <div className="mt-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <DesignLinkStatusBadge status={status} />
            {status === 'approved' && <CustomerDecisionBadge decision={project.customerDesignDecision} />}
          </div>
          <SubmittedLinksList links={project.designLinks} />
        </div>
        {status === 'approved' && <CustomerRejectReason project={project} />}
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-2">
      {status === 'rejected' && project.designLinkRejectReason && (
        <p className="text-xs font-medium">
          Admin ne reject kiya: {project.designLinkRejectReason}
        </p>
      )}
      {customerRejected && (
        <>
          <CustomerRejectReason project={project} />
          <SubmittedLinksList links={project.designLinks} />
          <p className="text-xs font-medium">
            Customer ke liye ek naya (doosra) portfolio bhejein:
          </p>
        </>
      )}
      <MultiLinkForm
        submitting={submitting}
        buttonLabel={customerRejected ? 'Send New Portfolio' : 'Submit Link'}
        onSubmit={linksArray => onSubmit(project._id, linksArray)}
      />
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
  // अब एक साथ कई (multiple) links bhej sakte hain
  const handleSubmitDesignLink = async (projectId, links) => {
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
        body: JSON.stringify({ links })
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
      <div className="animate-spin rounded-full h-10 w-10 border-t" />
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {leads.length > 0 && (
        <div>
          <h2 className="text-sm font-black uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
            📥 New Leads
            <span className="text-[10px] bg-card border px-2 py-0.5 rounded-md font-black">
              {leads.length}
            </span>
          </h2>
          <div className="space-y-4">
            {leads.map(lead => (
              <div key={lead._id} className="bg-card border rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div className="flex-1">
                    <h3 className="text-base font-black uppercase tracking-wide">{lead.name}</h3>
                    {lead.scope && <p className="text-xs font-medium mt-1 uppercase tracking-wider">{lead.scope}</p>}
                    <div className="flex gap-2 mt-4 flex-wrap">
                      {lead.phone && <span className="text-xs font-semibold px-3 py-1.5 bg-card border rounded-xl">📞 +91 {lead.phone}</span>}
                      {lead.city && <span className="text-xs font-semibold px-3 py-1.5 bg-card border rounded-xl">📍 {lead.city}</span>}
                      {lead.budget && <span className="text-xs font-semibold px-3 py-1.5 bg-card border">💰 {lead.budget}</span>}
                      {lead.propertyType && <span className="text-xs font-semibold px-3 py-1.5 bg-card border rounded-xl">🏠 {lead.propertyType}</span>}
                      {lead.timeline && <span className="text-xs font-semibold px-3 py-1.5 bg-card border rounded-xl">⏱ {lead.timeline}</span>}
                    </div>
                  </div>
                  
                  <div className="flex sm:flex-col gap-2 shrink-0 w-full sm:w-auto">
                    <div role="button" tabIndex={0} onClick={() => handleAccept(lead._id.toString())} onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') handleAccept(lead._id.toString());
                    }} className={`flex-1 sm:flex-none text-center px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all duration-200 cursor-pointer select-none ${!!actionLoading ? 'opacity-40 cursor-not-allowed bg-card  ' : 'bg-card   bg-card '}`}>
                      {actionLoading === lead._id + '_accept' ? 'Processing...' : '✓ Accept'}
                    </div>
                    
                    <div role="button" tabIndex={0} onClick={() => handleReject(lead._id.toString())} onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') handleReject(lead._id.toString());
                    }} className={`flex-1 sm:flex-none text-center px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all duration-200 cursor-pointer select-none ${!!actionLoading ? 'opacity-40 cursor-not-allowed bg-card  ' : 'bg-card    '}`}>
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
        <h2 className="text-sm font-black uppercase tracking-[0.3em] mb-4">
          Active Projects
        </h2>
        {projects.length === 0 ? (
          <div className="bg-card border rounded-2xl p-10 text-center shadow-sm">
            <p className="text-sm font-black uppercase tracking-wider">No projects assigned yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map(p => (
              <div key={p._id} className="bg-card border rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-black uppercase tracking-wide">{p.name}</h3>
                    {p.description && <p className="text-xs font-medium mt-1 leading-relaxed max-w-2xl">{p.description}</p>}
                    <div className="flex gap-2 mt-4 flex-wrap">
                      {p.city && <span className="text-xs font-semibold px-3 py-1.5 bg-card border rounded-xl">📍 {p.city}</span>}
                      {p.budget && <span className="text-xs font-semibold px-3 py-1.5 bg-card border">💰 {p.budget}</span>}
                      {p.category && <span className="text-xs font-semibold px-3 py-1.5 bg-card border rounded-xl">🏠 {p.category}</span>}
                      {p.timeline && <span className="text-xs font-semibold px-3 py-1.5 bg-card border rounded-xl">⏱ {p.timeline}</span>}
                    </div>

                    <DesignLinkForm
                      project={p}
                      submitting={linkSubmitting === p._id}
                      onSubmit={handleSubmitDesignLink}
                    />
                  </div>
                  
                  <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-md border shrink-0 ${p.status === 'completed' ? 'bg-card  ' : p.status === 'in-progress' ? 'bg-card  ' : 'bg-card  '}`}>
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