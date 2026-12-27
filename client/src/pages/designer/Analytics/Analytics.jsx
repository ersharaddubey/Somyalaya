import { useEffect, useState } from 'react';
import API from '../../../api/axios';

export default function Analytics() {
  const [d, setD] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { API.get('/growth/analytics').then(r => setD(r.data)).catch(() => setFailed(true)); }, []);
  if (failed) return <p>Analytics could not be loaded. Refresh to try again.</p>;
  if (!d) return <p role="status">Loading analytics…</p>;
  const max = Math.max(1, ...d.days.map(x => x.views));
  return <div className="space-y-6">
    <h2 className="text-2xl font-bold">Analytics, last 30 days</h2>
    <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[['Profile views', d.views], ['Inquiries', d.inquiries], ['Approved reviews (all time)', d.reviews], ['Average rating', d.reviews ? d.rating : 'None yet']].map(([k, v]) =>
        <div key={k} className="bg-surface border rounded-2xl p-5"><dt className="text-sm">{k}</dt><dd className="text-2xl font-bold">{v}</dd></div>)}
    </dl>
    <div className="bg-surface border rounded-2xl p-5">
      {d.days.length === 0 ? <p>No profile views recorded yet.</p> : d.days.map(x => <div key={x.day} className="flex items-center gap-3 text-xs py-1">
        <span className="w-20">{x.day.slice(5)}</span>
        <span className="flex-1"><span className="block h-2 rounded bg-brand" style={{ width: `${(x.views / max) * 100}%` }} /></span>
        <span className="w-8 text-right">{x.views}</span>
      </div>)}
    </div>
  </div>;
}
