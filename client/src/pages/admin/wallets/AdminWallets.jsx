import React, { useState, useEffect } from 'react';
import { Wallet, Users, Palette, Search, TrendingUp, Gift, Loader2 } from 'lucide-react';
const API = import.meta.env.VITE_API_URL || 'http://localhost:5001';
export default function AdminWallets() {
  const [tab, setTab] = useState('customers');
  const [search, setSearch] = useState('');
  const [data, setData] = useState({
    customers: [],
    designers: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    const fetchWallets = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/api/admin/wallets`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.message);
        setData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchWallets();
  }, []);
  const filtered = (data[tab] || []).filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));
  const totalBalance = (data[tab] || []).reduce((s, u) => s + u.balance, 0);
  const totalReferrals = (data[tab] || []).reduce((s, u) => s + u.referrals, 0);
  const totalEarned = (data[tab] || []).reduce((s, u) => s + u.totalEarned, 0);
  if (loading) return <div className="min-h-screen bg-babyblossom flex items-center justify-center">
      <Loader2 className="animate-spin text-creamypeach" size={40} />
    </div>;
  if (error) return <div className="min-h-screen bg-babyblossom flex items-center justify-center">
      <p className="text-red-600 font-medium">❌ {error}</p>
    </div>;
  return <div className="min-h-screen bg-babyblossom text-greycarmine p-6 font-sans">
      <div className="max-w-6xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-obsidianplum flex items-center gap-3">
            <Wallet className="text-creamypeach" size={32} />
            Wallet Manager
          </h1>
          <p className="text-sm text-greycarmine mt-1">Customer aur Designer ke wallet balance aur referral stats dekho.</p>
        </div>

        <div className="flex gap-3 mb-6">
          <button onClick={() => {
          setTab('customers');
          setSearch('');
        }} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${tab === 'customers' ? 'bg-creamypeach text-white shadow-sm shadow-creamypeach-dark/20' : 'bg-babyblossom border border-onionwhite text-greycarmine hover:bg-babyblossom'}`}>
            <Users size={16} /> Customers ({data.customers.length})
          </button>
          <button onClick={() => {
          setTab('designers');
          setSearch('');
        }} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${tab === 'designers' ? 'bg-creamypeach text-white shadow-sm shadow-creamypeach-dark/20' : 'bg-babyblossom border border-onionwhite text-greycarmine hover:bg-babyblossom'}`}>
            <Palette size={16} /> Designers ({data.designers.length})
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-babyblossom border border-onionwhite rounded-2xl p-5 shadow-sm">
            <p className="text-xs text-greycarmine uppercase tracking-wider font-semibold flex items-center gap-1.5"><Wallet size={13} /> Total Wallet Balance</p>
            <h2 className="text-3xl font-black text-obsidianplum mt-2">₹{totalBalance.toLocaleString('en-IN')}</h2>
          </div>
          <div className="bg-babyblossom border border-onionwhite rounded-2xl p-5 shadow-sm">
            <p className="text-xs text-greycarmine uppercase tracking-wider font-semibold flex items-center gap-1.5"><Gift size={13} /> Total Referrals</p>
            <h2 className="text-3xl font-black text-obsidianplum mt-2">{totalReferrals}</h2>
          </div>
          <div className="bg-babyblossom border border-onionwhite rounded-2xl p-5 shadow-sm">
            <p className="text-xs text-greycarmine uppercase tracking-wider font-semibold flex items-center gap-1.5"><TrendingUp size={13} /> Total Earned</p>
            <h2 className="text-3xl font-black text-obsidianplum mt-2">₹{totalEarned.toLocaleString('en-IN')}</h2>
          </div>
        </div>

        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-greycarmine/70" />
          <input type="text" placeholder={`Search ${tab}...`} value={search} onChange={e => setSearch(e.target.value)} className="w-full bg-babyblossom border border-onionwhite rounded-xl pl-9 pr-4 py-2.5 text-sm text-obsidianplum placeholder-slate-400 outline-none focus:border-creamypeach-dark focus:ring-2 focus:ring-creamypeach-dark/10 transition-all" />
        </div>

        <div className="bg-babyblossom border border-onionwhite rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-babyblossom border-b border-onionwhite text-greycarmine text-xs uppercase tracking-wider font-semibold">
                <th className="text-left p-4">Name</th>
                <th className="text-left p-4">Email</th>
                <th className="text-left p-4">Referral Code</th>
                <th className="text-right p-4">Wallet Balance</th>
                <th className="text-right p-4">Referrals</th>
                <th className="text-right p-4">Total Earned</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u, i) => <tr key={u._id} className={`border-b border-onionwhite hover:bg-babyblossom/80 transition-all ${i === filtered.length - 1 ? 'border-0' : ''}`}>
                  <td className="p-4 font-semibold text-obsidianplum">{u.name}</td>
                  <td className="p-4 text-greycarmine">{u.email}</td>
                  <td className="p-4 font-mono text-creamypeach text-xs font-semibold">{u.referralCode || '—'}</td>
                  <td className="p-4 text-right font-bold text-emerald-600">₹{u.balance.toLocaleString('en-IN')}</td>
                  <td className="p-4 text-right text-creamypeach font-semibold">{u.referrals}</td>
                  <td className="p-4 text-right text-indigo-600 font-semibold">₹{u.totalEarned.toLocaleString('en-IN')}</td>
                </tr>)}
              {filtered.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-greycarmine/70">Koi result nahi mila</td></tr>}
            </tbody>
          </table>
        </div>

      </div>
    </div>;
}
