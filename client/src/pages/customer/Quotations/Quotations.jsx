import React, { useEffect, useState } from 'react';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const statusColor = {
  pending_approval: '  border ',
  approved: 'bg-surface  border ',
  rejected: '  border ',
  accepted: '  border ',
  declined: 'bg-surface  border '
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
      flash('Amount is required', 'error');
      return;
    }
    if (form.source === 'request' && !form.quoteRequestId) {
      flash('Select a quote request', 'error');
      return;
    }
    if (form.source === 'project' && !form.projectId) {
      flash('Select a project', 'error');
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
      <div className="animate-spin rounded-full h-8 w-8 border-t" />
    </div>;
  return <div className="max-w-6xl mx-auto space-y-6">
      
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 rounded-2xl border ">
        <div>
          <div className="text-[10px] font-black uppercase tracking-[0.3em] mb-0.5">Commercial Dispatch</div>
          <h2 className="text-2xl font-black uppercase tracking-wide">Quotations</h2>
          <p className="text-xs font-semibold uppercase tracking-wider mt-0.5">
            {quotes.length} total generated &middot; <span className="">{assignedReqs.length} pending requests</span>
          </p>
        </div>
        
        
        <button type="button" role="button" onClick={() => {
        setShowForm(!showForm);
        if (!showForm) setForm(EMPTY_FORM);
      }} className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md ${showForm ? 'bg-surface border   bg-surface' : 'bg-surface  bg-surface'}`}>
          {showForm ? '✕ Close Form' : '+ Build Quotation'}
        </button>
      </div>

      
      {msg.text && <div className={`p-4 rounded-xl text-xs font-black uppercase tracking-widest border transition-all animate-fadeIn ${msg.type === 'success' ? 'bg-surface  ' : '  '}`}>
          {msg.text}
        </div>}

      
      {showForm && <form onSubmit={handleSend} className="bg-surface rounded-2xl border overflow-hidden animate-slideDown">
          <div className="p-5 border-b">
            <h3 className="text-sm font-black uppercase tracking-wide">Quotation Blueprint Engine</h3>
            <p className="text-[10px] font-bold uppercase tracking-wider mt-0.5">Configure transaction value metrics for administrative audit approval pipelines.</p>
          </div>

          <div className="p-6 space-y-6">
            
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest block">Workflow Origin Module</label>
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
            }} className={`p-4 rounded-xl text-left border transition-all cursor-pointer outline-none ${form.source === key ? ' bg-surface-soft shadow-inner' : ' bg-surface-soft'}`}>
                    <p className="text-xs font-black uppercase tracking-wide">{label}</p>
                    <p className="text-[11px] mt-1.5 leading-relaxed font-medium">{desc}</p>
                  </div>)}
              </div>
            </div>

            
            <div className="p-4 rounded-xl border">
              {form.source === 'request' ? <div className="w-full">
                  <label className="text-[10px] font-black uppercase tracking-widest block mb-2">Target Assigned Proposal Slots</label>
                  {assignedReqs.length === 0 ? <p className="text-xs font-medium italic py-1">No pending allocated requests logged in current structural assignment queue.</p> : <select value={form.quoteRequestId} onChange={e => {
              const val = e.target.value;
              const r = assignedReqs.find(req => req._id === val);
              setForm({
                ...form,
                quoteRequestId: val,
                projectName: r?.projectName || '',
                customerId: r?.customer?._id || r?.customerId || ''
              });
            }} className="w-full px-3 py-2.5 rounded-lg border text-xs focus:outline-none transition appearance-none">
                      <option value="" className="">Choose data pipeline target allocation...</option>
                      {assignedReqs.map(r => <option key={r._id} value={r._id} className="">
                          {r.projectName} — Client: {r.customer?.name || 'Unknown'} {r.budget ? `(Est: ₹${r.budget})` : ''}
                        </option>)}
                    </select>}
                </div> : <div className="w-full">
                  <label className="text-[10px] font-black uppercase tracking-widest block mb-2">Target Registered Production Node</label>
                  {projects.length === 0 ? <p className="text-xs font-medium italic py-1">No active operational project instances configured under your digital token.</p> : <select value={form.projectId} onChange={e => {
              const val = e.target.value;
              const p = projects.find(proj => proj._id === val);
              setForm({
                ...form,
                projectId: val,
                customerId: p?.customer?._id || p?.customerId || '',
                projectName: p?.name || ''
              });
            }} className="w-full px-3 py-2.5 rounded-lg border text-xs focus:outline-none transition appearance-none">
                      <option value="" className="">Select linked dynamic system file...</option>
                      {projects.map(p => <option key={p._id} value={p._id} className="">
                          {p.name} — Client ID: {p.customer?.name || 'Unknown'}
                        </option>)}
                    </select>}
                </div>}
            </div>

            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest block">Financial Valuation Metric (₹) *</label>
                <input type="number" value={form.amount} onChange={e => setForm({
              ...form,
              amount: e.target.value
            })} className="w-full px-3 py-2.5 rounded-lg border focus:outline-none transition font-mono" placeholder="e.g. 150000" />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest block">Expected Operational Processing Window</label>
                <input type="text" value={form.timeline} onChange={e => setForm({
              ...form,
              timeline: e.target.value
            })} className="w-full px-3 py-2.5 rounded-lg border focus:outline-none transition uppercase tracking-wider text-[11px] font-bold" placeholder="e.g. 4-6 Weeks Processing Scope" />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest block">Inclusions Scope Architecture Blueprint</label>
                <input type="text" value={form.includes} onChange={e => setForm({
              ...form,
              includes: e.target.value
            })} className="w-full px-3 py-2.5 rounded-lg border focus:outline-none transition font-medium" placeholder="e.g. 3D Visualization, Layout Blueprints, Execution Specs" />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest block">Internal Auditing Memo Notes</label>
                <input type="text" value={form.note} onChange={e => setForm({
              ...form,
              note: e.target.value
            })} className="w-full px-3 py-2.5 rounded-lg border focus:outline-none transition font-medium" placeholder="System structural documentation specifications..." />
              </div>
            </div>
          </div>

          
          <div className="px-6 py-4 border-t flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              {form.projectName ? <p className="text-[10px] font-black uppercase tracking-widest">
                  Target Destination Node: <span className="tracking-wide font-black lowercase">{form.projectName}</span>
                </p> : <p className="text-[10px] font-black uppercase tracking-widest italic">No workspace object linked to current compilation dispatch framework.</p>}
            </div>
            <button type="submit" role="button" disabled={submitting} className="w-full sm:w-auto px-6 py-2.5 bg-surface rounded-xl text-xs font-black uppercase tracking-widest bg-surface transition shadow-md disabled:opacity-40">
              {submitting ? 'Transmitting Data Matrix...' : 'Dispatch for System Validation'}
            </button>
          </div>
        </form>}

      
      <div className="space-y-4">
        <div className="flex gap-1.5 p-1 rounded-xl w-max border  select-none">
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
        }} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer outline-none ${filter === key ? 'bg-surface  shadow-md' : '  bg-surface'}`}>
              {label}
            </span>)}
        </div>

        
        {filtered.length === 0 ? <div className="bg-surface border border-dashed rounded-2xl p-12 text-center">
            <p className="text-xs uppercase font-black tracking-widest">No transaction structures match active navigation filter tokens.</p>
          </div> : <div className="space-y-3">
            {filtered.map(q => <div key={q._id} className="bg-surface rounded-xl border transition-all p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                <div className="space-y-1.5 md:max-w-xs w-full">
                  <h4 className="font-black uppercase tracking-wide text-sm leading-tight">{q.projectName}</h4>
                  <div className="text-[10px] font-black uppercase tracking-wider space-y-0.5">
                    <p>Client Map: <span className="lowercase tracking-normal font-bold">{q.customer?.name || 'N/A'}</span></p>
                    <p className="font-mono">Timestamp: {q.createdAt ? new Date(q.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                }) : 'N/A'}</p>
                  </div>
                </div>

                
                <div className="flex-1 border-t md:border-t-0 md:border-l pt-3 md:pt-0 md:pl-6 space-y-2">
                  {q.includes && <div className="text-xs font-medium leading-relaxed">
                      <span className="font-black uppercase tracking-widest text-[9px] mr-2 block md:inline-block">Inclusions</span>
                      {q.includes}
                    </div>}
                  {q.note && <div className="text-xs italic font-medium leading-relaxed">
                      <span className="font-black uppercase tracking-widest text-[9px] mr-2 not-italic block md:inline-block">Internal Memo</span>
                      "{q.note}"
                    </div>}
                  {q.adminNote && q.status === 'rejected' && <div className="mt-2 p-3 rounded-lg border text-xs font-medium">
                      <span className="font-black uppercase tracking-wider text-[10px] mr-1 block mb-0.5">Manager Feedback Logs:</span> 
                      {q.adminNote}
                    </div>}
                </div>

                
                <div className="flex md:flex-col items-center md:items-end justify-between gap-3 border-t md:border-t-0 pt-3 md:pt-0 w-full md:w-auto">
                  <div className="text-left md:text-right">
                    <p className="text-lg font-mono font-black">₹{q.amount?.toLocaleString('en-IN')}</p>
                    {q.timeline && <p className="text-[9px] font-black uppercase tracking-widest mt-0.5">{q.timeline}</p>}
                  </div>
                  <span className={`text-[9px] px-2.5 py-0.5 rounded-md font-black tracking-widest uppercase border ${statusColor[q.status] || 'bg-surface  '}`}>
                    {statusLabel[q.status] || q.status}
                  </span>
                </div>
              </div>)}
          </div>}
      </div>
    </div>;
}
