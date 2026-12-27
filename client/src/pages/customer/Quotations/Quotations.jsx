import React, { useEffect, useState } from 'react';
import API from '../../../api/axios';

const statusLabel = {
  approved: 'Waiting for your reply',
  accepted: 'Accepted',
  declined: 'Declined'
};

export default function Quotations() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState('');
  const [error, setError] = useState('');

  const load = () => API.get('/customer/quotations')
    .then(r => setQuotes(r.data))
    .catch(() => setError('Could not load quotations. Refresh and try again.'))
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const respond = async (id, action) => {
    setActing(id);
    setError('');
    try {
      await API.put(`/customer/quotations/${id}/${action}`);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || 'Request failed. Try again.');
    } finally {
      setActing('');
    }
  };

  if (loading) return <p className="p-6">Loading quotations...</p>;

  return <div className="max-w-4xl mx-auto p-4 space-y-4">
    <h1 className="text-xl font-bold">My quotations</h1>
    {error && <p role="alert">{error}</p>}
    {!quotes.length && <p>No quotations yet. They appear here after admin approval.</p>}
    {quotes.map(q => <div key={q._id} className="bg-surface border rounded-xl p-4 space-y-2">
      <div className="flex flex-wrap justify-between gap-2">
        <h2 className="font-semibold">{q.projectName}</h2>
        <span className="text-sm">{statusLabel[q.status] || q.status}</span>
      </div>
      <p className="font-bold">₹{Number(q.amount).toLocaleString('en-IN')}</p>
      <p className="text-sm text-muted">{[q.designer?.name, q.timeline].filter(Boolean).join(' · ')}</p>
      {q.includes && <p className="text-sm">{q.includes}</p>}
      {q.note && <p className="text-sm">{q.note}</p>}
      {q.status === 'approved' && <div className="flex gap-2">
        <button disabled={acting === q._id} onClick={() => respond(q._id, 'accept')} className="sy-button-primary px-4 py-2 text-xs">Accept</button>
        <button disabled={acting === q._id} onClick={() => respond(q._id, 'reject')} className="sy-button-secondary px-4 py-2 text-xs">Decline</button>
      </div>}
    </div>)}
  </div>;
}
