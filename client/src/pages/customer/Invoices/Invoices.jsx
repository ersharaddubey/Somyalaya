import { useState, useEffect } from "react";
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetchInvoices();
  }, []);
  const fetchInvoices = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE_URL}/api/customer/invoices`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      const approved = Array.isArray(data) ? data.filter(inv => ["unpaid", "paid", "partial"].includes(inv.status)) : [];
      setInvoices(approved);
    } catch (err) {
      console.error("Fetch invoices error:", err);
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  };
  const handleDownload = async invoiceId => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE_URL}/api/customer/invoices/${invoiceId}/download`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${invoiceId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
    }
  };
  const statusColor = {
    paid: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30",
    unpaid: "bg-rose-500/10 text-rose-400 border border-rose-500/30",
    partial: "bg-amber-500/10 text-amber-400 border border-amber-500/30"
  };
  if (loading) return <div className="flex flex-col items-center justify-center min-h-screen bg-transparent">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white/40 mb-4"></div>
      <p className="text-white/60 text-xs font-bold tracking-widest uppercase">Loading Invoices...</p>
    </div>;
  return <div className="min-h-screen bg-transparent text-white p-6 md:p-10">
      
      
      <div className="mb-8">
        <div className="text-[10px] text-white/50 mb-1 font-black uppercase tracking-[0.3em]">Finance / Statements</div>
        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white">My Invoices</h1>
        <p className="text-white/70 text-sm mt-1">Apne projects ke milestone payments ki digital receipts aur pending bills yahan track karein.</p>
      </div>

      {invoices.length === 0 ? <div className="text-center py-24 border border-[var(--color-border-glass-subtle)] bg-white/5 backdrop-blur-md shadow-[var(--shadow-glass-depth)] rounded-3xl">
          <p className="text-5xl mb-4 opacity-70">🧾</p>
          <p className="text-white/80 font-bold uppercase tracking-wider text-xs">Koi invoice nahi mila.</p>
          <p className="text-white/50 text-xs mt-1">Jab designer invoice approve karega, yahan dikhega.</p>
        </div> : <div className="space-y-4 max-w-5xl">
          {invoices.map(inv => <div key={inv._id} className="bg-white/5 backdrop-blur-md border border-[var(--color-border-glass-subtle)] rounded-2xl p-6 hover:border-[var(--color-border-glass-light)] transition-all duration-300 shadow-[var(--shadow-glass-depth)]">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="flex-1 w-full">
                  <div className="flex items-center gap-3 mb-3">
                    <p className="font-black tracking-tight text-lg text-white">
                      Invoice #{inv.invoiceNumber || inv._id?.slice(-6).toUpperCase()}
                    </p>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${statusColor[inv.status?.toLowerCase()] || "bg-white/10 text-white/70 border border-white/20"}`}>
                      {inv.status || "Unpaid"}
                    </span>
                  </div>
                  
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-white/80 mb-4">
                    <p><span className="text-white/40 font-medium">Project:</span> {inv.projectName || "Standard Consultation"}</p>
                    <p><span className="text-white/40 font-medium">Designer:</span> {inv.designer?.name || "Somyalaya Consultant"}</p>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs border-t border-[var(--color-border-glass-subtle)] pt-4">
                    <div>
                      <p className="text-white/40 font-bold uppercase tracking-wider mb-0.5">Issue Date</p>
                      <p className="text-white/90 font-medium">{inv.createdAt ? new Date(inv.createdAt).toLocaleDateString("en-IN", {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  }) : "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-white/40 font-bold uppercase tracking-wider mb-0.5">Due Date</p>
                      <p className={`font-semibold ${inv.dueDate && new Date(inv.dueDate) < new Date() && inv.status !== 'paid' ? "text-rose-400 font-bold" : "text-white/90"}`}>
                        {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString("en-IN", {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  }) : "N/A"}
                      </p>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <p className="text-white/40 font-bold uppercase tracking-wider mb-0.5">Total Payable</p>
                      <p className="font-black text-white text-base">₹{inv.amount?.toLocaleString("en-IN")}.00</p>
                    </div>
                  </div>
                </div>
                
                
                <div className="w-full sm:w-auto flex sm:flex-col gap-2 self-stretch sm:self-start justify-end select-none">
                  <div role="button" tabIndex={0} onClick={() => handleDownload(inv._id)} onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') handleDownload(inv._id);
            }} className="w-full sm:w-auto px-5 py-2.5 text-xs font-black uppercase tracking-widest outline-none">
                    📥 Download PDF
                  </div>
                </div>
              </div>
              
              
              {inv.items && inv.items.length > 0 && <div className="mt-5 bg-black/10 border border-[var(--color-border-glass-subtle)] rounded-xl p-4">
                  <p className="text-white/40 text-[10px] mb-3 font-black uppercase tracking-[0.15em]">Bill Breakdown</p>
                  <div className="space-y-2">
                    {inv.items.map((item, j) => <div key={j} className="flex justify-between text-xs py-1.5 border-b border-[var(--color-border-glass-subtle)]/50 last:border-0 last:pb-0">
                        <span className="text-white/80 font-medium">{item.name}</span>
                        <span className="text-white font-bold">₹{item.price?.toLocaleString("en-IN")}.00</span>
                      </div>)}
                  </div>
                </div>}
            </div>)}
        </div>}
    </div>;
};
export default Invoices;
