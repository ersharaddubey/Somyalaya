import { useState, useEffect } from "react";
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID;
const loadRazorpayScript = () => new Promise(resolve => {
  if (window.Razorpay) return resolve(true);
  const script = document.createElement("script");
  script.src = "https://checkout.razorpay.com/v1/checkout.js";
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});
const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);
  const [payError, setPayError] = useState("");
  useEffect(() => {
    fetchInvoices();
    loadRazorpayScript();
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
  const handlePay = async invoice => {
    setPayError("");
    setPayingId(invoice._id);
    try {
      const scriptReady = await loadRazorpayScript();
      if (!scriptReady || !window.Razorpay) {
        throw new Error("Razorpay load nahi ho paya. Internet check karke dobara try karein.");
      }
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE_URL}/api/customer/invoices/${invoice._id}/razorpay/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Order creation failed");
      }
      const order = await res.json();
      const options = {
        key: RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "Somyalaya",
        description: `Invoice #${order.invoiceNumber}`,
        order_id: order.orderId,
        handler: async response => {
          try {
            const verifyRes = await fetch(`${BASE_URL}/api/customer/invoices/${invoice._id}/razorpay/verify`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
              },
              body: JSON.stringify(response)
            });
            if (!verifyRes.ok) {
              const errData = await verifyRes.json().catch(() => ({}));
              throw new Error(errData.error || "Payment verify nahi ho paya");
            }
            await fetchInvoices();
          } catch (err) {
            console.error("Verify error:", err);
            setPayError(err.message || "Payment verify karte waqt error aayi.");
          } finally {
            setPayingId(null);
          }
        },
        modal: {
          ondismiss: () => setPayingId(null)
        },
        prefill: {
          name: localStorage.getItem("userName") || "",
          email: localStorage.getItem("userEmail") || ""
        },
        theme: {
          color: "#152530"
        }
      };
      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", response => {
        setPayError(response?.error?.description || "Payment fail ho gaya. Dobara try karein.");
        setPayingId(null);
      });
      rzp.open();
    } catch (err) {
      console.error("Payment error:", err);
      setPayError(err.message || "Payment start karne mein error aayi. Dobara try karein.");
      setPayingId(null);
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

      {payError && <div className="max-w-5xl mb-6 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-xl">
          {payError}
        </div>}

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
                  {inv.status !== "paid" && <div role="button" tabIndex={0} onClick={() => !payingId && handlePay(inv)} onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') handlePay(inv);
            }} className="w-full sm:w-auto px-5 py-2.5 text-xs font-black uppercase tracking-widest outline-none bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-xl text-center cursor-pointer hover:bg-emerald-500/20 transition-all">
                    {payingId === inv._id ? "Processing..." : "💳 Pay Now"}
                  </div>}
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
