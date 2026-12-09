import { useState, useEffect } from "react";
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const statusMeta = {
  pending_approval: {
    label: "Pending Approval",
    cls: "bg-surface  "
  },
  approved: {
    label: "Approved",
    cls: "bg-surface  "
  },
  rejected: {
    label: "Rejected",
    cls: "  "
  }
};
export default function QuotationApprovals() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending_approval");
  const [acting, setActing] = useState(null);
  const [rejectNote, setRejectNote] = useState({});
  const [showReject, setShowReject] = useState({});
  const [msg, setMsg] = useState({
    text: "",
    type: ""
  });
  const token = localStorage.getItem("token");
  const headers = {
    Authorization: `Bearer ${token}`
  };
  useEffect(() => {
    fetchAll();
  }, []);
  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/admin/quote-requests/quotations`, {
        headers
      });
      const data = await res.json();
      setQuotations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  const flash = (text, type = "success") => {
    setMsg({
      text,
      type
    });
    setTimeout(() => setMsg({
      text: "",
      type: ""
    }), 3000);
  };
  const handleApprove = async id => {
    setActing(id);
    try {
      const res = await fetch(`${BASE}/api/admin/quote-requests/quotations/${id}/approve`, {
        method: "PUT",
        headers
      });
      if (res.ok) {
        flash("Quotation approved! Customer ko dikh jayegi ✅");
        fetchAll();
      } else {
        const d = await res.json();
        flash(d.message || "Error", "error");
      }
    } catch {
      flash("Server error", "error");
    } finally {
      setActing(null);
    }
  };
  const handleReject = async id => {
    setActing(id);
    try {
      const res = await fetch(`${BASE}/api/admin/quote-requests/quotations/${id}/reject`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...headers
        },
        body: JSON.stringify({
          adminNote: rejectNote[id] || ""
        })
      });
      if (res.ok) {
        flash("Quotation has been rejected", "error");
        setShowReject(p => ({
          ...p,
          [id]: false
        }));
        fetchAll();
      } else {
        const d = await res.json();
        flash(d.message || "Error", "error");
      }
    } catch {
      flash("Server error", "error");
    } finally {
      setActing(null);
    }
  };
  const filtered = filter === "all" ? quotations : quotations.filter(q => q.status === filter);
  if (loading) return <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-t" />
    </div>;
  return <div className="max-w-6xl mx-auto space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="text-[10px] font-black uppercase tracking-[0.3em] mb-1">Workflow / Fin-Ops</div>
          <h2 className="text-3xl font-black uppercase tracking-wide">Quotation Approvals</h2>
          <p className="text-xs font-semibold uppercase tracking-wider mt-1">
            {quotations.filter(q => q.status === "pending_approval").length} pending review within system
          </p>
        </div>
        
        
        <div className="flex gap-1.5 flex-wrap p-1.5 rounded-xl border ">
          {[{
          key: "pending_approval",
          label: "Pending"
        }, {
          key: "approved",
          label: "Approved"
        }, {
          key: "rejected",
          label: "Rejected"
        }, {
          key: "all",
          label: "All Log"
        }].map(({
          key,
          label
        }) => <div key={key} role="button" tabIndex={0} onClick={() => setFilter(key)} onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') setFilter(key);
        }} className={`px-3.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all duration-150 cursor-pointer select-none ${filter === key ? "bg-brand-soft text-brand border border-brand font-black shadow-sm" : "bg-surface text-ink border border-line hover:bg-surface-soft"}`}>
              {label}
            </div>)}
        </div>
      </div>

      
      {msg.text && <div className={`p-4 rounded-xl text-xs font-black uppercase tracking-widest border shadow-lg animate-fade-in ${msg.type === "success" ? "  " : "  "}`}>
          {msg.type === "success" ? "⚡ " : "⚠️ "} {msg.text}
        </div>}

      
      {filtered.length === 0 ? <div className="bg-surface rounded-2xl p-16 text-center border">
          <p className="text-xs uppercase font-black tracking-widest">No quotation found in this category.</p>
        </div> : <div className="space-y-4">
          {filtered.map(q => {
        const s = statusMeta[q.status] || statusMeta.pending_approval;
        return <div key={q._id} className="bg-surface text-ink rounded-2xl border border-line shadow-sm p-6 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
                <div className="flex flex-col sm:flex-row justify-between gap-6">

                  
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-black text-base uppercase tracking-wide">{q.projectName}</h3>
                      <span className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border ${s.cls}`}>
                        {s.label}
                      </span>
                    </div>

                    <p className="text-xs font-medium tracking-wide">
                      Designer: <span className="font-bold">{q.designer?.name || "N/A"}</span>
                      <span className="mx-2">|</span>
                      Customer: <span className="font-bold">{q.customer?.name || "N/A"}</span>
                    </p>

                    <div className="flex items-baseline gap-2 pt-1">
                      <span className="text-lg font-black font-mono">
                        ₹{q.amount?.toLocaleString("en-IN")}
                      </span>
                      {q.timeline && <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border">
                          ⏱ {q.timeline}
                        </span>}
                    </div>

                    
                    {q.includes && <div className="text-xs p-3 rounded-xl border mt-2">
                        <span className="text-[9px] font-black block uppercase tracking-widest mb-1">Scope Inclusions</span>
                        {q.includes}
                      </div>}
                    
                    {q.note && <p className="text-xs italic font-medium pt-1">
                        "{q.note}"
                      </p>}
                    
                    {q.adminNote && q.status === "rejected" && <div className="text-xs p-3 rounded-xl border mt-2">
                        <span className="text-[9px] font-black block uppercase tracking-widest mb-0.5">Admin Disapproval Note</span>
                        {q.adminNote}
                      </div>}

                    <p className="text-[10px] font-bold uppercase tracking-wider pt-2">
                      Generated On: {new Date(q.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric"
                })}
                    </p>
                  </div>

                  
                  {q.status === "pending_approval" && <div className="flex flex-col gap-2 sm:items-end justify-start min-w-[200px]">
                      <div role="button" tabIndex={acting === q._id ? -1 : 0} onClick={() => {
                if (acting !== q._id) handleApprove(q._id);
              }} onKeyDown={e => {
                if (acting !== q._id && (e.key === 'Enter' || e.key === ' ')) handleApprove(q._id);
              }} className={`w-full sm:w-auto text-center px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all duration-150 cursor-pointer select-none ${acting === q._id ? "opacity-40 cursor-not-allowed bg-surface  " : "    shadow-md"}`}>
                        {acting === q._id ? "Processing..." : "✓ Approve"}
                      </div>

                      <div role="button" tabIndex={0} onClick={() => setShowReject(p => ({
                ...p,
                [q._id]: !p[q._id]
              }))} onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') setShowReject(p => ({
                  ...p,
                  [q._id]: !p[q._id]
                }));
              }} className="w-full sm:w-auto text-center px-4 py-2.5 bg-surface border rounded-xl text-xs font-black uppercase tracking-widest transition cursor-pointer select-none">
                        ✕ Reject
                      </div>

                      {showReject[q._id] && <div className="flex flex-col gap-2 w-full sm:w-56 mt-2 animate-scale-up">
                          <input type="text" placeholder="Reason for disapproval..." value={rejectNote[q._id] || ""} onChange={e => setRejectNote(p => ({
                  ...p,
                  [q._id]: e.target.value
                }))} className="w-full px-3 py-2 rounded-xl border text-xs font-medium focus:outline-none transition" />
                          <div role="button" tabIndex={acting === q._id ? -1 : 0} onClick={() => {
                  if (acting !== q._id) handleReject(q._id);
                }} onKeyDown={e => {
                  if (acting !== q._id && (e.key === 'Enter' || e.key === ' ')) handleReject(q._id);
                }} className={`text-center px-4 py-2  border   rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer select-none ${acting === q._id ? "opacity-40 cursor-not-allowed" : ""}`}>
                            Confirm Reject
                          </div>
                        </div>}
                    </div>}
                </div>
              </div>;
      })}
        </div>}
    </div>;
}