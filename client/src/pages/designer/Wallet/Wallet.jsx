import React, { useState, useEffect } from 'react';
import { Wallet, Gift, Copy, Check, ArrowUpRight, ArrowDownLeft, Clock, Info, Loader2 } from 'lucide-react';
const API = import.meta.env.VITE_API_URL || 'http://localhost:5001';
export default function DesignerWallet() {
  const [walletData, setWalletData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/api/designer/wallet/details`, {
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
  if (loading) return <div className="min-h-screen bg-babyblossom flex items-center justify-center">
      <Loader2 className="animate-spin text-blueloneliness" size={40} />
    </div>;
  if (error) return <div className="min-h-screen bg-babyblossom flex items-center justify-center">
      <p className="text-greycarmine text-sm font-medium">❌ {error}</p>
    </div>;
  return <div className="min-h-screen bg-babyblossom text-obsidianplum p-4 md:p-8 font-sans selection:bg-blueloneliness selection:text-babyblossom">
      <div className="max-w-5xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-obsidianplum flex items-center gap-3">
            <Wallet className="text-blueloneliness" size={32} />
            My Interior Wallet
          </h1>
          <p className="text-sm text-greycarmine mt-1">Manage your referral earnings, check rewards validity, and track transaction logs.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

          
          <div className="bg-babyblossom border border-onionwhite rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-48 shadow-lg transition-transform hover:scale-105">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-creamypeach/15 rounded-full blur-2xl"></div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-greycarmine flex items-center gap-1.5">
                Available Balance
                <span className="group relative cursor-pointer text-greycarmine/60 hover:text-greycarmine">
                  <Info size={14} />
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-obsidianplum text-xs text-onionwhite p-2 rounded-md w-48 text-center shadow-xl border border-babyblossom">
                    Valid for 1 year from the date of credit.
                  </span>
                </span>
              </p>
              <h2 className="text-4xl font-black text-obsidianplum mt-3 tracking-tight">
                ₹{(walletData?.balance || 0).toLocaleString('en-IN')}
              </h2>
            </div>
            <p className="text-xs text-onionwhite bg-blueloneliness px-3 py-1.5 rounded-full w-fit font-medium">
              100% usable on your next project booking
            </p>
          </div>

          
          <div className="bg-onionwhite border border-babyblossom rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-48 shadow-lg transition-transform hover:scale-105">
            <div className="absolute -left-12 -top-12 w-40 h-40 bg-greycarmine/20 rounded-full blur-2xl"></div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-greycarmine">Milestone Reward</p>
              <h2 className="text-2xl font-bold text-obsidianplum mt-3 tracking-tight">Extra 10% Off</h2>
              <p className="text-xs text-greycarmine mt-1">Unlocked when your referee completes a work order!</p>
            </div>
            {walletData?.extraTenPercentDiscount ? <span className="text-xs text-obsidianplum bg-creamypeach px-4 py-2 rounded-md font-semibold tracking-wide w-fit animate-pulse shadow-md">
                🎉 AVAILABLE AT CHECKOUT
              </span> : <span className="text-xs text-babyblossom bg-greycarmine px-3 py-1.5 rounded-md font-medium w-fit">
                Locked (Invite designer to upload first project)
              </span>}
          </div>

          
          <div className="bg-babyblossom border border-onionwhite bg-blueloneliness rounded-2xl p-6 flex flex-col justify-between h-48 shadow-xl text-babyblossom relative overflow-hidden transition-transform hover:scale-105">
             <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-onionwhite/15 rounded-full blur-lg"></div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-onionwhite flex items-center gap-1.5">
                <Gift size={14} className="text-creamypeach" />
                Invite & Earn Big
              </p>
              <p className="text-xs text-babyblossom/80 mt-1.5">
                Share code to get <span className="text-white font-bold">₹100</span> per Customer or <span className="text-white font-bold">₹250</span> per Designer.
              </p>
            </div>
            <div className="flex items-center gap-2 bg-babyblossom/10 border border-babyblossom/30 rounded-xl p-1.5 pl-3">
              <span className="text-sm font-mono font-bold text-white select-all">{walletData?.referralCode || '—'}</span>
              <button onClick={copyToClipboard} className="ml-auto bg-babyblossom hover:bg-onionwhite text-obsidianplum p-2 rounded-lg transition-colors shadow">
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>

        </div>

        
        <div className="bg-onionwhite/70 backdrop-blur border border-babyblossom rounded-2xl p-5 md:p-6 shadow-2xl">
          <h3 className="text-lg font-bold text-obsidianplum mb-6 tracking-tight flex items-center gap-2">
            <Clock size={18} className="text-greycarmine" />
            Wallet Statement & History
          </h3>
          <div className="space-y-3">
            {(walletData?.history || []).length === 0 ? <p className="text-center text-greycarmine py-8">Koi transaction nahi mili abhi tak.</p> : walletData.history.map(tx => <div key={tx._id} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${tx.isExpired ? 'bg-babyblossom/30 border-onionwhite opacity-60 select-none' : 'bg-babyblossom border-onionwhite hover:bg-babyblossom hover:shadow-md'}`}>
                  <div className="flex items-center gap-3.5">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.isExpired ? 'bg-babyblossom text-greycarmine/60' : tx.type === 'CREDIT' ? 'bg-creamypeach/30 text-creamypeach' : 'bg-greycarmine/15 text-greycarmine'}`}>
                      {tx.isExpired ? <Clock size={18} /> : tx.type === 'CREDIT' ? <ArrowUpRight size={18} className="text-blueloneliness" /> : <ArrowDownLeft size={18} />}
                    </div>
                    <div>
                      <h4 className={`text-sm font-medium ${tx.isExpired ? 'line-through text-greycarmine/60' : 'text-obsidianplum'}`}>
                        {tx.description}
                      </h4>
                      <p className="text-xs text-greycarmine/80 mt-0.5">{formatDate(tx.createdAt)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-bold ${tx.isExpired ? 'text-greycarmine/60' : tx.type === 'CREDIT' ? 'text-blueloneliness' : 'text-greycarmine'}`}>
                      {tx.type === 'CREDIT' ? `+₹${tx.amount}` : `-₹${tx.amount}`}
                    </span>
                    {tx.isExpired && <p className="text-[10px] text-greycarmine font-medium mt-0.5 uppercase tracking-wide">Expired</p>}
                  </div>
                </div>)}
          </div>
        </div>

      </div>
    </div>;
}
