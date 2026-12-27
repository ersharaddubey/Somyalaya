import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import API from '../../../api/axios';
import VerifiedBadge from '../../../components/common/VerifiedBadge';
import { CITIES } from '../../../lib/explore';

export default function CityDesigners() {
  const { city } = useParams();
  const name = CITIES.find(c => c.toLowerCase() === city?.toLowerCase());
  const [result, setResult] = useState({ city: null, list: [], error: false });
  useEffect(() => {
    if (!name) return;
    API.get(`/growth/cities/${name.toLowerCase()}`)
      .then(r => setResult({ city: name, list: r.data, error: false }))
      .catch(() => setResult({ city: name, list: [], error: true }));
  }, [name]);
  const loading = name && result.city !== name;

  return <div className="max-w-6xl mx-auto px-6 pt-28 pb-16 text-ink">
    <h1 className="text-3xl mb-2">{name ? `Interior designers in ${name}` : 'Find interior designers by city'}</h1>
    {name && <p className="text-ink-soft mb-8">Compare portfolios and send an inquiry to a designer in {name}.</p>}
    {loading && <p role="status">Loading designers…</p>}
    {name && !loading && !result.list.length && <p className="mb-6">{result.error ? 'Designers could not be loaded. Refresh to try again.' : <>No designers listed in {name} yet. <Link className="text-brand underline" to="/designers">See all designers</Link></>}</p>}
    {name && !loading && <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
      {result.list.map(d => <li key={d._id}><Link to={`/designers/${d._id}`} className="block h-full bg-surface border border-line rounded-xl p-5 hover:border-brand">
        <h2 className="font-semibold">{d.name}{d.isVerified && <VerifiedBadge />}</h2>
        <p className="text-sm text-ink-soft mt-1">{d.headline || d.specialization}</p>
      </Link></li>)}
    </ul>}
    <nav aria-label="Cities" className="flex flex-wrap gap-2">
      {CITIES.map(c => <Link key={c} to={`/interior-designers/${c.toLowerCase()}`} className="border border-line rounded-full px-4 py-2 text-sm hover:border-brand">{c}</Link>)}
    </nav>
  </div>;
}
