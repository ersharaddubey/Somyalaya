import React, { useEffect, useState } from 'react';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const statusColor = {
  pending_approval: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  approved: 'bg-glass-leads text-emerald-400 border border-emerald-500/20',
  rejected: 'bg-red-500/10 text-red-400 border border-red-500/20',
  accepted: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  declined: 'bg-white/5 text-white/40 border border-border-glass-subtle'
};
const statusLabel = {
  pending_approval: 'Pending Approval',
  approved: 'Approved by Admin',
  rejected: 'Rejected by Admin',
  accepted: 'Accepted by Customer',
  declined: 'Declined by Customer'
};
const EMPTY_FORM = {
  source: 'request',
  quoteRequestId: '',
  projectId: '',
  customerId: '',
  projectName: '',
  amount: '',
  timeline: '',
  includes: '',
  note: ''
};
export default function Quotations() {
  const [quotes, setQuotes] = useState([]);
  const [projects, setProjects] = useState([]);
  const [assignedReqs, setAssignedReqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({
    text: '',
    type: ''
  });
  const [filter, setFilter] = useState('all');
  useEffect(() => {
    fetchAll();
  }, []);
  const fetchAll = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    const headers = {
      Authorization: `Bearer ${token}`
    };
    try {
      const [qRes, pRes, rRes] = await Promise.all([fetch(`${BASE}/api/designer/quotations`, {
        headers
      }), fetch(`${BASE}/api/designer/projects`, {
        headers
      }), fetch(`${BASE}/api/designer/assigned-requests`, {
        headers
      })]);
      const qData = await qRes.json();
      const pData = await pRes.json();
      const rData = await rRes.json();
      setQuotes(Array.isArray(qData) ? qData : []);
      setProjects(Array.isArray(pData) ? pData : []);
      setAssignedReqs(Array.isArray(rData) ? rData : []);
    } catch (err) {
      console.error(err);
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
      type: ''
    }), 3000);
  };
  const handleSend = async e => {
    e.preventDefault();
    if (!form.amount) {
      flash('Amount required hai', 'error');
      return;
    }
    if (form.source === 'request' && !form.quoteRequestId) {
      flash('Quote request select karo', 'error');
      return;
    }
    if (form.source === 'project' && !form.projectId) {
      flash('Project select karo', 'error');
      return;
    }
    setSubmitting(true);
    const token = localStorage.getItem('token');
    const headers = {
      Authorization: `Bearer ${token}`
    };
    try {
      const body = {
        amount: Number(form.amount),
        timeline: form.timeline,
        includes: form.includes,
        note: form.note,
        ...(form.source === 'request' ? {
          quoteRequestId: form.quoteRequestId,
          projectName: form.projectName,
          customerId: form.customerId
        } : {
          projectId: form.projectId,
          customerId: form.customerId,
          projectName: form.projectName
        })
      };
      const res = await fetch(`${BASE}/api/designer/quotations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers
        },
        body: JSON.stringify(body)
      });
      if (res.ok) {
        flash('Quotation sent for admin approval! ✅');
        setShowForm(false);
        setForm(EMPTY_FORM);
        fetchAll();
      } else {
        const d = await res.json();
        flash(d.message || 'Error occurred while saving configuration', 'error');
      }
    } catch {
      flash('Server error', 'error');
    } finally {
      setSubmitting(false);
    }
  };
  const filtered = filter === 'all' ? quotes : quotes.filter(q => q.status === filter);
  if (loading) return <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-t border-t-white/60 border-white/10" />
    </div>;
  return <div className="max-w-6xl mx-auto space-y-6">
      
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-black/10 p-4 rounded-2xl border border-border-glass-subtle/30 backdrop-blur-md">
        <div>
          <div className="text-[10px] text-white/50 font-black uppercase tracking-[0.3em] mb-0.5">Commercial Dispatch</div>
          <h2 className="text-2xl font-black uppercase tracking-wide text-white">Quotations</h2>
          <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mt-0.5">
            {quotes.length} total generated &middot; <span className="text-amber-400">{assignedReqs.length} pending requests</span>
          </p>
        </div>
        
        
        <button type="button" role="button" onClick={() => {
        setShowForm(!showForm);
        if (!showForm) setForm(EMPTY_FORM);
      }} className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md ${showForm ? 'bg-white/5 border border-border-glass-subtle text-white hover:bg-white/10' : 'bg-white text-[#152530] hover:bg-white/90'}`}>
          {showForm ? '✕ Close Form' : '+ Build Quotation'}
        </button>
      </div>

      
      {msg.text && <div className={`p-4 rounded-xl text-xs font-black uppercase tracking-widest border transition-all animate-fadeIn ${msg.type === 'success' ? 'bg-glass-leads/20 text-emerald-400 border-emerald-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
          {msg.text}
        </div>}

      
      {showForm && <form onSubmit={handleSend} className="bg-glass-sidebar rounded-2xl border border-border-glass-subtle shadow-glass-depth overflow-hidden animate-slideDown">
          <div className="p-5 border-b border-border-glass-subtle/40 bg-black/10">
            <h3 className="text-sm font-black uppercase tracking-wide text-white">Quotation Blueprint Engine</h3>
            <p className="text-[10px] text-white/30 font-bold uppercase tracking-wider mt-0.5">Configure transaction value metrics for administrative audit approval pipelines.</p>
          </div>

          <div className="p-6 space-y-6">
            
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-white/40 block">Workflow Origin Module</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[{
              key: 'request',
              label: '📋 Request Pipeline',
              desc: 'Convert an unassigned pending incoming estimation ticket asset.'
            }, {
              key: 'project',
              label: '📁 Project Repository',
              desc: 'Link explicit financial logs structural node directly to an live active file.'
            }].map(({
              key,
              label,
              desc
            }) => <div key={key} role="button" tabIndex={0} onClick={() => setForm({
              ...EMPTY_FORM,
              source: key
            })} onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') setForm({
                ...EMPTY_FORM,
                source: key
              });
            }} className={`p-4 rounded-xl text-left border transition-all cursor-pointer outline-none ${form.source === key ? 'border-white/40 bg-white/[0.04] shadow-inner' : 'border-border-glass-subtle/40 hover:bg-white/[0.02]'}`}>
                    <p className="text-xs font-black uppercase tracking-wide text-white">{label}</p>
                    <p className="text-[11px] text-white/40 mt-1.5 leading-relaxed font-medium">{desc}</p>
                  </div>)}
              </div>
            </div>

            
            <div className="bg-black/10 p-4 rounded-xl border border-border-glass-subtle/40">
              {form.source === 'request' ? <div className="w-full">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40 block mb-2">Target Assigned Proposal Slots</label>
                  {assignedReqs.length === 0 ? <p className="text-xs text-white/30 font-medium italic py-1">No pending allocated requests logged in current structural assignment queue.</p> : <select value={form.quoteRequestId} onChange={e => {
              const val = e.target.value;
              const r = assignedReqs.find(req => req._id === val);
              setForm({
                ...form,
                quoteRequestId: val,
                projectName: r?.projectName || '',
                customerId: r?.customer?._id || r?.customerId || ''
              });
            }} className="w-full bg-black/40 text-white px-3 py-2.5 rounded-lg border border-border-glass-subtle text-xs focus:outline-none focus:border-white/20 transition appearance-none">
                      <option value="" className="bg-[#1a2630]">Choose data pipeline target allocation...</option>
                      {assignedReqs.map(r => <option key={r._id} value={r._id} className="bg-[#1a2630]">
                          {r.projectName} — Client: {r.customer?.name || 'Unknown'} {r.budget ? `(Est: ₹${r.budget})` : ''}
                        </option>)}
                    </select>}
                </div> : <div className="w-full">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40 block mb-2">Target Registered Production Node</label>
                  {projects.length === 0 ? <p className="text-xs text-white/30 font-medium italic py-1">No active operational project instances configured under your digital token.</p> : <select value={form.projectId} onChange={e => {
              const val = e.target.value;
              const p = projects.find(proj => proj._id === val);
              setForm({
                ...form,
                projectId: val,
                customerId: p?.customer?._id || p?.customerId || '',
                projectName: p?.name || ''
              });
            }} className="w-full bg-black/40 text-white px-3 py-2.5 rounded-lg border border-border-glass-subtle text-xs focus:outline-none focus:border-white/20 transition appearance-none">
                      <option value="" className="bg-[#1a2630]">Select linked dynamic system file...</option>
                      {projects.map(p => <option key={p._id} value={p._id} className="bg-[#1a2630]">
                          {p.name} — Client ID: {p.customer?.name || 'Unknown'}
                        </option>)}
                    </select>}
                </div>}
            </div>

            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 block">Financial Valuation Metric (₹) *</label>
                <input type="number" value={form.amount} onChange={e => setForm({
              ...form,
              amount: e.target.value
            })} className="w-full bg-black/10 text-white px-3 py-2.5 rounded-lg border border-border-glass-subtle focus:outline-none focus:border-white/20 transition font-mono" placeholder="e.g. 150000" />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 block">Expected Operational Processing Window</label>
                <input type="text" value={form.timeline} onChange={e => setForm({
              ...form,
              timeline: e.target.value
            })} className="w-full bg-black/10 text-white px-3 py-2.5 rounded-lg border border-border-glass-subtle focus:outline-none focus:border-white/20 transition uppercase tracking-wider text-[11px] font-bold" placeholder="e.g. 4-6 Weeks Processing Scope" />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 block">Inclusions Scope Architecture Blueprint</label>
                <input type="text" value={form.includes} onChange={e => setForm({
              ...form,
              includes: e.target.value
            })} className="w-full bg-black/10 text-white px-3 py-2.5 rounded-lg border border-border-glass-subtle focus:outline-none focus:border-white/20 transition font-medium" placeholder="e.g. 3D Visualization, Layout Blueprints, Execution Specs" />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 block">Internal Auditing Memo Notes</label>
                <input type="text" value={form.note} onChange={e => setForm({
              ...form,
              note: e.target.value
            })} className="w-full bg-black/10 text-white px-3 py-2.5 rounded-lg border border-border-glass-subtle focus:outline-none focus:border-white/20 transition font-medium" placeholder="System structural documentation specifications..." />
              </div>
            </div>
          </div>

          
          <div className="px-6 py-4 bg-black/10 border-t border-border-glass-subtle/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              {form.projectName ? <p className="text-[10px] font-black uppercase tracking-widest text-white/40">
                  Target Destination Node: <span className="text-white tracking-wide font-black lowercase">{form.projectName}</span>
                </p> : <p className="text-[10px] font-black uppercase tracking-widest text-white/30 italic">No workspace object linked to current compilation dispatch framework.</p>}
            </div>
            <button type="submit" role="button" disabled={submitting} className="w-full sm:w-auto px-6 py-2.5 bg-white text-[#152530] rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white/90 transition shadow-md disabled:opacity-40">
              {submitting ? 'Transmitting Data Matrix...' : 'Dispatch for System Validation'}
            </button>
          </div>
        </form>}

      
      <div className="space-y-4">
        <div className="flex gap-1.5 bg-black/20 p-1 rounded-xl w-max border border-border-glass-subtle/40 backdrop-blur-md select-none">
          {[{
          key: 'all',
          label: 'All Files'
        }, {
          key: 'pending_approval',
          label: 'Under Review'
        }, {
          key: 'approved',
          label: 'Approved'
        }, {
          key: 'accepted',
          label: 'Accepted'
        }, {
          key: 'rejected',
          label: 'Rejected'
        }].map(({
          key,
          label
        }) => <span key={key} role="button" tabIndex={0} onClick={() => setFilter(key)} onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') setFilter(key);
        }} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer outline-none ${filter === key ? 'bg-white text-[#152530] shadow-md' : 'text-white/40 hover:text-white hover:bg-white/5'}`}>
              {label}
            </span>)}
        </div>

        
        {filtered.length === 0 ? <div className="bg-glass-sidebar border border-dashed border-border-glass-subtle rounded-2xl p-12 text-center shadow-glass-depth">
            <p className="text-xs uppercase font-black tracking-widest text-white/30">No transaction structures match active navigation filter tokens.</p>
          </div> : <div className="space-y-3">
            {filtered.map(q => <div key={q._id} className="bg-glass-sidebar rounded-xl border border-border-glass-subtle shadow-glass-depth hover:border-white/10 transition-all p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                <div className="space-y-1.5 md:max-w-xs w-full">
                  <h4 className="font-black text-white uppercase tracking-wide text-sm leading-tight">{q.projectName}</h4>
                  <div className="text-[10px] font-black uppercase tracking-wider text-white/40 space-y-0.5">
                    <p>Client Map: <span className="text-white/60 lowercase tracking-normal font-bold">{q.customer?.name || 'N/A'}</span></p>
                    <p className="font-mono text-white/30">Timestamp: {q.createdAt ? new Date(q.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                }) : 'N/A'}</p>
                  </div>
                </div>

                
                <div className="flex-1 border-t md:border-t-0 md:border-l border-border-glass-subtle/30 pt-3 md:pt-0 md:pl-6 space-y-2">
                  {q.includes && <div className="text-white/60 text-xs font-medium leading-relaxed">
                      <span className="font-black text-white/40 uppercase tracking-widest text-[9px] mr-2 block md:inline-block">Inclusions</span>
                      {q.includes}
                    </div>}
                  {q.note && <div className="text-white/40 text-xs italic font-medium leading-relaxed">
                      <span className="font-black text-white/40 uppercase tracking-widest text-[9px] mr-2 not-italic block md:inline-block">Internal Memo</span>
                      "{q.note}"
                    </div>}
                  {q.adminNote && q.status === 'rejected' && <div className="mt-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
                      <span className="font-black uppercase tracking-wider text-[10px] mr-1 block mb-0.5">Manager Feedback Logs:</span> 
                      {q.adminNote}
                    </div>}
                </div>

                
                <div className="flex md:flex-col items-center md:items-end justify-between gap-3 border-t md:border-t-0 border-border-glass-subtle/30 pt-3 md:pt-0 w-full md:w-auto">
                  <div className="text-left md:text-right">
                    <p className="text-lg font-mono font-black text-white">₹{q.amount?.toLocaleString('en-IN')}</p>
                    {q.timeline && <p className="text-[9px] font-black text-white/40 uppercase tracking-widest mt-0.5">{q.timeline}</p>}
                  </div>
                  <span className={`text-[9px] px-2.5 py-0.5 rounded-md font-black tracking-widest uppercase border ${statusColor[q.status] || 'bg-white/5 text-white/40 border-border-glass-subtle'}`}>
                    {statusLabel[q.status] || q.status}
                  </span>
                </div>
              </div>)}
          </div>}
      </div>
    </div>;
}
