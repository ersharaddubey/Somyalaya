import React, { useEffect, useState } from 'react';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
export default function Revenue() {
  const [data, setData] = useState({
    total: 0,
    thisMonth: 0,
    pending: 0,
    quotations: []
  });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch(`${BASE}/api/designer/revenue`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).then(r => r.json()).then(d => setData(d)).catch(() => {}).finally(() => setLoading(false));
  }, []);
  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-greycarmine" /></div>;
  return <div>
      <h2 className="text-2xl font-bold mb-6 text-obsidianplum">Revenue</h2>
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[['Total Earned', `₹${data.total?.toLocaleString('en-IN')}`], ['This Month', `₹${data.thisMonth?.toLocaleString('en-IN')}`], ['Pending', `₹${data.pending?.toLocaleString('en-IN')}`]].map(([label, val]) => <div key={label} className="bg-babyblossom rounded-2xl p-5 border border-onionwhite shadow-sm">
            <p className="text-sm text-greycarmine">{label}</p>
            <p className="text-2xl font-bold text-obsidianplum mt-1">{val}</p>
          </div>)}
      </div>
      <div className="bg-babyblossom rounded-2xl border border-onionwhite shadow-sm overflow-hidden">
        <div className="p-5 border-b border-onionwhite"><h3 className="font-semibold text-obsidianplum">Accepted Quotations</h3></div>
        {data.quotations?.length === 0 ? <p className="p-8 text-center text-greycarmine/70">Koi accepted quotation nahi hai.</p> : <table className="w-full text-sm">
            <thead><tr className="bg-onionwhite/40 text-greycarmine text-xs">
              <th className="text-left px-5 py-3">Project</th>
              <th className="text-left px-5 py-3">Amount</th>
              <th className="text-left px-5 py-3">Date</th>
            </tr></thead>
            <tbody>
              {data.quotations?.map(q => <tr key={q._id} className="border-t border-onionwhite hover:bg-babyblossom">
                  <td className="px-5 py-3 text-obsidianplum">{q.projectName || q.project?.name || 'Project'}</td>
                  <td className="px-5 py-3 text-blueloneliness font-semibold">₹{q.amount?.toLocaleString('en-IN')}</td>
                  <td className="px-5 py-3 text-greycarmine/70">{new Date(q.updatedAt).toLocaleDateString('en-IN')}</td>
                </tr>)}
            </tbody>
          </table>}
      </div>
    </div>;
}
