import { useEffect, useState } from 'react';
import API from '../../../api/axios';

export default function DesignerModeration() {
  const [designers, setDesigners] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');
  const fail = () => setError('Request failed. Refresh and try again.');
  useEffect(() => {
    API.get('/growth/admin/designers').then(r => setDesigners(r.data)).catch(fail);
    API.get('/growth/admin/reviews').then(r => setReviews(r.data)).catch(fail);
  }, []);
  const verify = d => API.patch(`/growth/admin/designers/${d._id}/verify`, { verified: !d.isVerified })
    .then(r => setDesigners(list => list.map(x => x._id === d._id ? { ...x, isVerified: r.data.isVerified, isApproved: r.data.isVerified || x.isApproved } : x))).catch(fail);
  const moderate = (id, status) => API.patch(`/growth/admin/reviews/${id}`, { status })
    .then(() => setReviews(list => list.filter(x => x._id !== id))).catch(fail);
  const row = 'bg-surface border rounded-xl p-4 flex flex-wrap items-center justify-between gap-3';

  return <div className="space-y-8">
    {error && <p role="alert">{error}</p>}
    <section className="space-y-3">
      <h2 className="text-xl font-bold">Designer verification</h2>
      {designers.map(d => <div key={d._id} className={row}>
        <span>{d.name} <span className="text-sm text-muted">{d.email} {d.city}{d.isApproved === false && ' · Waiting for approval'}</span></span>
        <button onClick={() => verify(d)} className="sy-button-secondary px-4 py-2 text-xs">{d.isVerified ? 'Remove verification' : d.isApproved === false ? 'Approve designer' : 'Verify designer'}</button>
      </div>)}
    </section>
    <section className="space-y-3">
      <h2 className="text-xl font-bold">Reviews waiting for approval</h2>
      {!reviews.length && <p>Nothing to review.</p>}
      {reviews.map(r => <div key={r._id} className={row}>
        <span className="text-sm">{r.customer?.name} on {r.designer?.name}, {r.rating}/5: {r.text}</span>
        <span className="flex gap-2">
          <button onClick={() => moderate(r._id, 'approved')} className="sy-button-primary px-4 py-2 text-xs">Approve</button>
          <button onClick={() => moderate(r._id, 'rejected')} className="sy-button-secondary px-4 py-2 text-xs">Reject</button>
        </span>
      </div>)}
    </section>
  </div>;
}
