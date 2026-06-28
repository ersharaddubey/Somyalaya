import React, { useState, useEffect } from 'react';
import { Wallet, Gift, Copy, Check, ArrowUpRight, ArrowDownLeft, Clock, Info, Loader2 } from 'lucide-react';
const API = import.meta.env.VITE_API_URL || 'http://localhost:5001';
export default function CustomerWallet() {
  const [walletData, setWalletData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/api/customer/wallet/details`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.message);
        setWalletData(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchWallet();
  }, []);
  const copyToClipboard = () => {
    navigator.clipboard.writeText(walletData?.referralCode || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const formatDate = dateString => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };
  if (loading) return <div className="min-h-screen bg-obsidianplum flex items-center justify-center">
      <Loader2 className="animate-spin text-emerald-500" size={40} />
    </div>;
  if (error) return <div className="min-h-screen bg-obsidianplum flex items-center justify-center">
      <p className="text-red-400 text-sm">❌ {error}</p>
    </div>;
  return <div className="min-h-screen bg-obsidianplum text-onionwhite p-4 md:p-8 font-sans selection:bg-emerald-500 selection:text-black">
      <div className="max-w-5xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Wallet className="" size={32} />
            My Interior Wallet
          </h1>
          <p className="text-sm text-greycarmine mt-1">Manage your referral earnings, check rewards validity, and track transaction logs.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

          
          <div className="bg-greycarmine border border-greycarmine rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-48 shadow-xl">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl"></div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-greycarmine flex items-center gap-1.5">
                Available Balance
                <span className="group relative cursor-pointer text-greycarmine hover:text-gray-300">
                  <Info size={14} />
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-black text-xs text-gray-200 p-2 rounded-md w-48 text-center border border-greycarmine">
                    Valid for 1 year from the date of credit.
                  </span>
                </span>
              </p>
              <h2 className="text-4xl font-black text-white mt-3 tracking-tight">
                ₹{(walletData?.balance || 0).toLocaleString('en-IN')}
              </h2>
            </div>
            <p className="text-xs px-2.5 py-1 rounded-md w-fit font-medium">
              100% usable on your next design order
            </p>
          </div>

          
          <div className="bg-greycarmine border border-greycarmine rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-48 shadow-xl">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-greycarmine">Milestone Reward</p>
              <h2 className="text-2xl font-bold text-white mt-3 tracking-tight">Extra 5% Off</h2>
              <p className="text-xs text-greycarmine mt-1">Unlocked because your referee booked an interior work order!</p>
            </div>
            {walletData?.extraTenPercentDiscount ? <span className="text-xs text-indigo-400 bg-indigo-950/50 border border-indigo-900/40 px-3 py-1.5 rounded-md font-semibold tracking-wide w-fit animate-pulse">
                🎉 AVAILABLE AT CHECKOUT
              </span> : <span className="text-xs text-greycarmine bg-obsidianplum px-3 py-1.5 rounded-md font-medium w-fit">
                Locked (Invite friend to do home work)
              </span>}
          </div>

          
          <div className="bg-greycarmine border border-greycarmine rounded-2xl p-6 flex flex-col justify-between h-48 shadow-xl">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-greycarmine flex items-center gap-1.5">
                <Gift size={14} className="text-emerald-400" />
                Invite & Earn Big
              </p>
              <p className="text-xs text-gray-300 mt-1.5">
                Share code to get <span className="text-white font-bold">₹100</span> per Customer or <span className="text-white font-bold">₹250</span> per Designer.
              </p>
            </div>
            <div className="flex items-center gap-2 bg-obsidianplum border border-greycarmine rounded-xl p-1.5 pl-3">
              <span className="text-sm font-mono font-bold text-white select-all">{walletData?.referralCode || '—'}</span>
              <button onClick={copyToClipboard} className="ml-auto bg-emerald-600 hover:bg-emerald-500 text-white p-2 rounded-lg transition-all">
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>

        </div>

        
        <div className="bg-greycarmine border border-greycarmine rounded-2xl p-5 md:p-6 shadow-2xl">
          <h3 className="text-lg font-bold text-white mb-6 tracking-tight flex items-center gap-2">
            <Clock size={18} className="text-greycarmine" />
            Wallet Statement & History
          </h3>
          <div className="space-y-3">
            {(walletData?.history || []).length === 0 ? <p className="text-center text-greycarmine py-8">Koi transaction nahi mili abhi tak.</p> : walletData.history.map(tx => <div key={tx._id} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${tx.isExpired ? 'bg-obsidianplum/50 border-onionwhite opacity-50 select-none' : 'bg-greycarmine/80 border-greycarmine hover:bg-greycarmine/70'}`}>
                  <div className="flex items-center gap-3.5">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.isExpired ? 'bg-obsidianplum text-greycarmine' : tx.type === 'CREDIT' ? 'bg-emerald-950/70 text-emerald-400' : 'bg-red-950/70 text-red-400'}`}>
                      {tx.isExpired ? <Clock size={18} /> : tx.type === 'CREDIT' ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
                    </div>
                    <div>
                      <h4 className={`text-sm font-medium ${tx.isExpired ? 'line-through text-greycarmine' : 'text-white'}`}>
                        {tx.description}
                      </h4>
                      <p className="text-xs text-greycarmine mt-0.5">{formatDate(tx.createdAt)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-bold tracking-tight ${tx.isExpired ? 'text-greycarmine' : tx.type === 'CREDIT' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {tx.type === 'CREDIT' ? `+₹${tx.amount}` : `-₹${tx.amount}`}
                    </span>
                    {tx.isExpired && <p className="text-[10px] text-red-500 font-medium mt-0.5 uppercase tracking-wide">Expired</p>}
                  </div>
                </div>)}
          </div>
        </div>

      </div>
    </div>;
}
