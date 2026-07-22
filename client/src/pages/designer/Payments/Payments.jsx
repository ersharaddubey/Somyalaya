import React, { useEffect, useState } from 'react';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');
  useEffect(() => {
    fetch(`${BASE}/api/designer/payments`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).then(r => r.json()).then(d => setPayments(Array.isArray(d) ? d : [])).catch(() => setPayments([])).finally(() => setLoading(false));
  }, []);
  const statusColor = {
    paid: ' border  ',
    pending: ' border  ',
    failed: ' border  '
  };
  if (loading) return <div className="flex items-center justify-center h-64 bg-transparent">
      <div className="animate-spin rounded-full h-10 w-10 border-2" />
    </div>;
  const total = payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + (p.amount || 0), 0);
  return <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      
      
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-wide uppercase">Payments Registry</h2>
          <p className="text-xs font-medium mt-1">Track and manage inbound designer transactions</p>
        </div>
      </div>

      
      <div className="backdrop-blur-md rounded-2xl p-5 border shadow-[var(--)] inline-block min-w-[240px]">
        <p className="text-[10px] font-bold uppercase tracking-widest">Total Earnings Received</p>
        <p className="text-2xl font-black mt-1.5 tracking-wide">₹{total.toLocaleString('en-IN')}</p>
      </div>

      
      {payments.length === 0 ? <div className="rounded-2xl p-16 text-center border shadow-[var(--)]">
          <div className="text-3xl mb-3 opacity-60">💰</div>
          <p className="text-xs uppercase tracking-widest font-black">No Logs Available</p>
          <p className="text-xs mt-1 font-medium">No transactional data recorded inside this lifecycle matrix.</p>
        </div> : <div className="backdrop-blur-md rounded-2xl overflow-hidden border shadow-[var(--)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-[10px] font-bold uppercase tracking-widest border-b">
                  <th className="px-5 py-4 font-bold">Customer Client</th>
                  <th className="px-5 py-4 font-bold">Amount Statement</th>
                  <th className="px-5 py-4 font-bold">Status Flag</th>
                  <th className="px-5 py-4 font-bold text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {payments.map(p => <tr key={p._id} className="bg-card transition-colors duration-150">
                    <td className="px-5 py-4 font-bold tracking-wide">{p.customer?.name || 'Identity Not Set'}</td>
                    <td className="px-5 py-4 font-bold">₹{p.amount?.toLocaleString('en-IN')}</td>
                    <td className="px-5 py-4">
                      <span className={`text-[9px] px-2.5 py-0.5 rounded-md font-black uppercase tracking-widest ${statusColor[p.status] || ' '}`}>
                        {p.status || 'unknown'}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-medium text-right">
                      {p.createdAt ? new Date(p.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                }) : '—'}
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </div>}
    </div>;
}
