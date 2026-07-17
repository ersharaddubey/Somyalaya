import React, { useEffect, useState } from 'react';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const statusColor = {
  pending_approval: 'bg-onionwhite text-greycarmine',
  approved: 'bg-creamypeach/25 text-obsidianplum',
  rejected: 'bg-greycarmine/20 text-greycarmine',
  accepted: 'bg-blueloneliness/15 text-blueloneliness',
  declined: 'bg-onionwhite/60 text-greycarmine'
};
const statusLabel = {
  pending_approval: 'Pending Approval',
  approved: 'Approved',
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
  const token = localStorage.getItem('token');
  const headers = {
    Authorization: `Bearer ${token}`
  };
  useEffect(() => {
    fetchAll();
  }, []);
  const fetchAll = async () => {
    setLoading(true);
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
  const handleSend = async () => {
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
    try {
      const body = {
        amount: form.amount,
        timeline: form.timeline,
        includes: form.includes,
        note: form.note,
        ...(form.source === 'request' ? {
          quoteRequestId: form.quoteRequestId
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
        flash(d.message || 'Error', 'error');
      }
    } catch {
      flash('Server error', 'error');
    } finally {
      setSubmitting(false);
    }
  };
  const filtered = filter === 'all' ? quotes : quotes.filter(q => q.status === filter);
  if (loading) return <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-greycarmine" />
    </div>;
  return <div>
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-obsidianplum">Quotations</h2>
          <p className="text-greycarmine text-sm mt-0.5">{quotes.length} total · {assignedReqs.length} assigned requests pending</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-obsidianplum text-babyblossom rounded-xl text-sm hover:bg-greycarmine transition">
          {showForm ? '✕ Cancel' : '+ New Quotation'}
        </button>
      </div>

      
      {msg.text && <div className={`mb-4 p-3 rounded-xl text-sm border ${msg.type === 'success' ? 'bg-creamypeach/20 text-obsidianplum border-creamypeach/40' : 'bg-greycarmine/10 text-greycarmine border-greycarmine/30'}`}>
          {msg.text}
        </div>}

      
      {showForm && <div className="bg-babyblossom rounded-2xl border border-onionwhite p-6 mb-6 space-y-5">
          <h3 className="font-semibold text-obsidianplum">New Quotation</h3>

          
          <div className="flex gap-2">
            {[{
          key: 'request',
          label: '📋 From Quote Request'
        }, {
          key: 'project',
          label: '📁 From Project'
        }].map(({
          key,
          label
        }) => <button key={key} onClick={() => setForm({
          ...EMPTY_FORM,
          source: key
        })} className={`px-4 py-2 rounded-xl text-sm font-medium transition ${form.source === key ? 'bg-obsidianplum text-babyblossom' : 'bg-onionwhite text-greycarmine hover:bg-onionwhite/70'}`}>
                {label}
              </button>)}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {form.source === 'request' ? <div className="col-span-2">
                <label className="text-xs text-greycarmine block mb-1">Select Assigned Request</label>
                {assignedReqs.length === 0 ? <p className="text-sm text-greycarmine/70 italic">Koi assigned request nahi abhi.</p> : <select value={form.quoteRequestId} onChange={e => {
            const r = assignedReqs.find(r => r._id === e.target.value);
            setForm({
              ...form,
              quoteRequestId: e.target.value,
              projectName: r?.projectName || ''
            });
          }} className="w-full px-3 py-2 rounded-xl border border-onionwhite text-sm focus:outline-none focus:border-creamypeach">
                    <option value="">Choose request...</option>
                    {assignedReqs.map(r => <option key={r._id} value={r._id}>
                        {r.projectName} — {r.customer?.name}
                        {r.budget ? ` · Budget: ${r.budget}` : ''}
                      </option>)}
                  </select>}
              </div> : <div className="col-span-2">
                <label className="text-xs text-greycarmine block mb-1">Select Project</label>
                {projects.length === 0 ? <p className="text-sm text-greycarmine/70 italic">Koi project nahi assigned.</p> : <select value={form.projectId} onChange={e => {
            const p = projects.find(p => p._id === e.target.value);
            setForm({
              ...form,
              projectId: e.target.value,
              customerId: p?.customer?._id || '',
              projectName: p?.name || ''
            });
          }} className="w-full px-3 py-2 rounded-xl border border-onionwhite text-sm focus:outline-none focus:border-creamypeach">
                    <option value="">Choose project...</option>
                    {projects.map(p => <option key={p._id} value={p._id}>
                        {p.name} — {p.customer?.name}
                      </option>)}
                  </select>}
              </div>}

            
            <div>
              <label className="text-xs text-greycarmine block mb-1">Amount (₹) *</label>
              <input type="number" value={form.amount} onChange={e => setForm({
            ...form,
            amount: e.target.value
          })} className="w-full px-3 py-2 rounded-xl border border-onionwhite text-sm focus:outline-none focus:border-creamypeach" placeholder="e.g. 25000" />
            </div>

            
            <div>
              <label className="text-xs text-greycarmine block mb-1">Timeline</label>
              <input type="text" value={form.timeline} onChange={e => setForm({
            ...form,
            timeline: e.target.value
          })} className="w-full px-3 py-2 rounded-xl border border-onionwhite text-sm focus:outline-none focus:border-creamypeach" placeholder="e.g. 4 weeks" />
            </div>

            
            <div>
              <label className="text-xs text-greycarmine block mb-1">Includes</label>
              <input type="text" value={form.includes} onChange={e => setForm({
            ...form,
            includes: e.target.value
          })} className="w-full px-3 py-2 rounded-xl border border-onionwhite text-sm focus:outline-none focus:border-creamypeach" placeholder="e.g. 3D render + site visit" />
            </div>

            
            <div>
              <label className="text-xs text-greycarmine block mb-1">Note</label>
              <input type="text" value={form.note} onChange={e => setForm({
            ...form,
            note: e.target.value
          })} className="w-full px-3 py-2 rounded-xl border border-onionwhite text-sm focus:outline-none focus:border-creamypeach" placeholder="Additional note..." />
            </div>
          </div>

          
          {form.projectName && <p className="text-xs text-greycarmine/80">Project: <span className="text-greycarmine font-medium">{form.projectName}</span></p>}

          <button onClick={handleSend} disabled={submitting} className="px-6 py-2 bg-obsidianplum text-babyblossom rounded-xl text-sm hover:bg-greycarmine transition disabled:opacity-50">
            {submitting ? 'Sending...' : 'Send for Admin Approval'}
          </button>
        </div>}

      
      <div className="flex gap-2 flex-wrap mb-4">
        {[{
        key: 'all',
        label: 'All'
      }, {
        key: 'pending_approval',
        label: 'Pending'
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
      }) => <button key={key} onClick={() => setFilter(key)} className={`px-3 py-1 rounded-full text-xs font-medium transition ${filter === key ? 'bg-obsidianplum text-babyblossom' : 'bg-onionwhite text-greycarmine hover:bg-onionwhite/70'}`}>
            {label}
          </button>)}
      </div>

      
      {filtered.length === 0 ? <div className="bg-babyblossom rounded-2xl p-8 text-center border border-onionwhite shadow-sm">
          <p className="text-greycarmine/70">Koi quotation nahi is category mein.</p>
        </div> : <div className="space-y-3">
          {filtered.map(q => <div key={q._id} className="bg-babyblossom rounded-2xl p-5 border border-onionwhite shadow-sm flex justify-between items-start">
              <div>
                <p className="font-semibold text-obsidianplum">{q.projectName}</p>
                <p className="text-sm text-greycarmine mt-0.5">
                  Customer: <span className="text-obsidianplum">{q.customer?.name}</span>
                </p>
                <p className="text-sm text-blueloneliness font-semibold mt-1">
                  ₹{q.amount?.toLocaleString('en-IN')}
                  {q.timeline && <span className="text-greycarmine/70 font-normal ml-2 text-xs">· {q.timeline}</span>}
                </p>
                {q.includes && <p className="text-xs text-greycarmine/70 mt-0.5">Includes: {q.includes}</p>}
                {q.note && <p className="text-xs text-greycarmine/70 italic mt-0.5">"{q.note}"</p>}
                {q.adminNote && q.status === 'rejected' && <p className="text-xs text-greycarmine mt-1">Admin: {q.adminNote}</p>}
                <p className="text-xs text-greycarmine/50 mt-1">
                  {new Date(q.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })}
                </p>
              </div>
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColor[q.status] || 'bg-onionwhite text-greycarmine'}`}>
                {statusLabel[q.status] || q.status}
              </span>
            </div>)}
        </div>}
    </div>;
}
