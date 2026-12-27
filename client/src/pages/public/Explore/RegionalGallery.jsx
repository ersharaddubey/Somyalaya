import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../../api/axios';
import { REGIONS } from '../../../lib/explore';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const src = u => (!u || /^(http|data:)/.test(u) ? u : `${BASE}${u}`);

export default function RegionalGallery() {
  const [region, setRegion] = useState('');
  const [items, setItems] = useState([]);
  useEffect(() => {
    let live = true;
    API.get('/growth/gallery', { params: { region } }).then(r => live && setItems(r.data)).catch(() => live && setItems([]));
    return () => { live = false; };
  }, [region]);

  return <div className="max-w-6xl mx-auto px-6 pt-28 pb-16 text-ink">
    <h1 className="text-3xl mb-6">Regional Indian interiors</h1>
    <div className="flex flex-wrap gap-2 mb-4">
      {['', ...Object.keys(REGIONS)].map(r => <button key={r} aria-pressed={region === r} onClick={() => setRegion(r)} className={`rounded-full border px-4 py-2 text-sm ${region === r ? 'bg-brand border-brand text-white' : 'border-line'}`}>{r || 'All regions'}</button>)}
    </div>
    <p className="text-ink-soft mb-8">{REGIONS[region] || 'Projects by our designers, grouped by the regional style they draw on.'}</p>
    {!items.length && <p>No projects here yet. <Link to="/designers" className="text-brand underline">Browse designers</Link></p>}
    <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {items.map(p => <li key={p._id}><Link to={`/designers/${p.designerId}`} className="block bg-surface border border-line rounded-xl overflow-hidden">
        {p.image && <img src={src(p.image)} alt={p.title} loading="lazy" className="w-full aspect-[4/3] object-cover" />}
        <div className="p-4"><h2 className="font-semibold">{p.title}</h2><p className="text-sm text-muted">{p.region}, by {p.designer}</p></div>
      </Link></li>)}
    </ul>
  </div>;
}
