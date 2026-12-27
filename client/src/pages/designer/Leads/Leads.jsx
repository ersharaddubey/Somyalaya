import React, { useEffect, useState } from 'react';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');
  useEffect(() => {
    fetch(`${BASE}/api/designer/leads`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).then(r => r.json()).then(d => setLeads(Array.isArray(d) ? d : [])).catch(() => setLeads([])).finally(() => setLoading(false));
  }, []);
  if (loading) return <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2" />
    </div>;
  return <div>
      <h2 className="text-2xl font-bold mb-6">Leads</h2>

      {leads.length === 0 ? <div className="bg-surface rounded-2xl p-8 text-center border shadow-sm">
          <p className="">No lead is available right now.</p>
        </div> : <div className="space-y-3">
          {leads.map(p => <div key={p._id} className="bg-surface rounded-2xl p-5 border shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold">{p.name}</h3>
                  <p className="text-sm mt-1">{p.message || p.description}</p>
                  {p.phone && <p className="text-sm mt-1"><a className="underline" href={`tel:${p.phone}`}>{p.phone}</a> {p.email}</p>}
                  <div className="flex gap-4 mt-2">
                    {p.customer?.name && <span className="text-xs">👤 {p.customer.name}</span>}
                    {p.customer?.city && <span className="text-xs">📍 {p.customer.city}</span>}
                    {p.budget && <span className="text-xs">💰 ₹{p.budget?.toLocaleString('en-IN')}</span>}
                    {p.category && <span className="text-xs">🏠 {p.category}</span>}
                  </div>
                </div>
                <span className="text-xs px-3 py-1 rounded-full font-medium">
                  New Lead
                </span>
              </div>
            </div>)}
        </div>}
    </div>;
}
