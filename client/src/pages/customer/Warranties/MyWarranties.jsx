import { useState, useEffect } from "react";
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const MyWarranties = () => {
  const [warranties, setWarranties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  useEffect(() => {
    fetchWarranties();
  }, []);
  const fetchWarranties = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE_URL}/api/customer/invoices/warranties`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      setWarranties(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch warranties error:", err);
      setWarranties([]);
    } finally {
      setLoading(false);
    }
  };
  const formatDate = d => d ? new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }) : "N/A";
  const statusConfig = {
    active: {
      label: "Active",
      color: "bg-green-50 text-green-700 border border-green-200"
    },
    expired: {
      label: "Expired",
      color: "bg-red-50 text-red-700 border border-red-200"
    },
    unknown: {
      label: "—",
      color: "bg-onionwhite text-greycarmine border border-onionwhite"
    }
  };
  const filtered = filter === "all" ? warranties : warranties.filter(w => w.status === filter);
  const counts = {
    all: warranties.length,
    active: warranties.filter(w => w.status === "active").length,
    expired: warranties.filter(w => w.status === "expired").length
  };
  if (loading) return <div className="flex flex-col items-center justify-center min-h-screen bg-babyblossom">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-creamypeach mb-4"></div>
      <p className="text-greycarmine text-xs font-bold tracking-widest uppercase">Loading Warranties...</p>
    </div>;
  return <div className="min-h-screen bg-babyblossom text-obsidianplum p-6 md:p-10">
      <div className="mb-8">
        <div className="text-[10px] text-creamypeach mb-1 font-black uppercase tracking-[0.3em]">Products / Coverage</div>
        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-obsidianplum">My Warranties</h1>
        <p className="text-greycarmine text-sm mt-1">Aapke purchase kiye gaye products ki warranty status yahan track karein.</p>
      </div>

      <div className="flex gap-2 mb-6">
        {[{
        id: "all",
        label: "All"
      }, {
        id: "active",
        label: "Active"
      }, {
        id: "expired",
        label: "Expired"
      }].map(tab => <button key={tab.id} onClick={() => setFilter(tab.id)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${filter === tab.id ? "bg-obsidianplum text-white border-obsidianplum" : "bg-babyblossom text-greycarmine border-onionwhite hover:border-greycarmine"}`}>
            {tab.label}
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${filter === tab.id ? "bg-babyblossom/10 text-white" : "bg-onionwhite text-greycarmine"}`}>
              {counts[tab.id]}
            </span>
          </button>)}
      </div>

      {filtered.length === 0 ? <div className="text-center py-24 border-2 border-dashed border-onionwhite rounded-3xl bg-babyblossom shadow-sm">
          <p className="text-5xl mb-4 opacity-70">🛡️</p>
          <p className="text-greycarmine font-bold uppercase tracking-wider text-xs">Koi warranty record nahi mila.</p>
          <p className="text-greycarmine/70 text-xs mt-1">Jab aapke invoice items mein warranty add hogi, yahan dikhegi.</p>
        </div> : <div className="space-y-4 max-w-5xl">
          {filtered.map(w => <div key={w.itemId} className="bg-babyblossom border border-onionwhite rounded-2xl p-6 hover:border-creamypeach/40 transition-all duration-300 shadow-sm hover:shadow-md">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="flex-1 w-full">
                  <div className="flex items-center gap-3 mb-3">
                    <p className="font-black tracking-tight text-lg text-obsidianplum">{w.itemName}</p>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${statusConfig[w.status]?.color}`}>
                      {statusConfig[w.status]?.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-greycarmine mb-4">
                    <p><span className="text-greycarmine/70 font-medium">Project:</span> {w.projectName || "N/A"}</p>
                    <p><span className="text-greycarmine/70 font-medium">Invoice:</span> #{w.invoiceNumber}</p>
                  </div>
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs border-t border-onionwhite pt-4">
                    <div>
                      <p className="text-greycarmine/70 font-bold uppercase tracking-wider mb-0.5">Purchase Date</p>
                      <p className="text-greycarmine font-medium">{formatDate(w.purchaseDate)}</p>
                    </div>
                    <div>
                      <p className="text-greycarmine/70 font-bold uppercase tracking-wider mb-0.5">Warranty Period</p>
                      <p className="text-greycarmine font-medium">{w.warrantyDuration}</p>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <p className="text-greycarmine/70 font-bold uppercase tracking-wider mb-0.5">Expires On</p>
                      <p className={`font-semibold ${w.status === "expired" ? "text-red-600" : "text-greycarmine"}`}>
                        {formatDate(w.expiryDate)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>)}
        </div>}
    </div>;
};
export default MyWarranties;
