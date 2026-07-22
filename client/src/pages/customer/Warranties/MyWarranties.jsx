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
      color: "  border "
    },
    expired: {
      label: "Expired",
      color: "  border "
    },
    unknown: {
      label: "—",
      color: "bg-card  border "
    }
  };
  const filtered = filter === "all" ? warranties : warranties.filter(w => w.status === filter);
  const counts = {
    all: warranties.length,
    active: warranties.filter(w => w.status === "active").length,
    expired: warranties.filter(w => w.status === "expired").length
  };
  if (loading) return <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 mb-4"></div>
      <p className="text-xs font-bold tracking-widest uppercase">Loading Warranties...</p>
    </div>;
  return <div className="min-h-screen p-6 md:p-10">
      <div className="mb-8">
        <div className="text-[10px] mb-1 font-black uppercase tracking-[0.3em]">Products / Coverage</div>
        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight">My Warranties</h1>
        <p className="text-sm mt-1">Aapke purchase kiye gaye products ki warranty status yahan track karein.</p>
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
      }].map(tab => <button key={tab.id} onClick={() => setFilter(tab.id)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${filter === tab.id ? "  " : "   "}`}>
            {tab.label}
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${filter === tab.id ? " " : "bg-card "}`}>
              {counts[tab.id]}
            </span>
          </button>)}
      </div>

      {filtered.length === 0 ? <div className="text-center py-24 border-2 border-dashed rounded-3xl shadow-sm">
          <p className="text-5xl mb-4 opacity-70">🛡️</p>
          <p className="font-bold uppercase tracking-wider text-xs">Koi warranty record nahi mila.</p>
          <p className="text-xs mt-1">Jab aapke invoice items mein warranty add hogi, yahan dikhegi.</p>
        </div> : <div className="space-y-4 max-w-5xl">
          {filtered.map(w => <div key={w.itemId} className="border rounded-2xl p-6 transition-all duration-300 shadow-sm hover:shadow-md">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="flex-1 w-full">
                  <div className="flex items-center gap-3 mb-3">
                    <p className="font-black tracking-tight text-lg">{w.itemName}</p>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${statusConfig[w.status]?.color}`}>
                      {statusConfig[w.status]?.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm mb-4">
                    <p><span className="font-medium">Project:</span> {w.projectName || "N/A"}</p>
                    <p><span className="font-medium">Invoice:</span> #{w.invoiceNumber}</p>
                  </div>
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs border-t pt-4">
                    <div>
                      <p className="font-bold uppercase tracking-wider mb-0.5">Purchase Date</p>
                      <p className="font-medium">{formatDate(w.purchaseDate)}</p>
                    </div>
                    <div>
                      <p className="font-bold uppercase tracking-wider mb-0.5">Warranty Period</p>
                      <p className="font-medium">{w.warrantyDuration}</p>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <p className="font-bold uppercase tracking-wider mb-0.5">Expires On</p>
                      <p className={`font-semibold ${w.status === "expired" ? "" : ""}`}>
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
