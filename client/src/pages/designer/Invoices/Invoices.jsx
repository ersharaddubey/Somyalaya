import { useState, useEffect } from "react";
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    projectId: "",
    projectName: "",
    customerId: "",
    amount: "",
    dueDate: "",
    items: []
  });
  const [currentItem, setCurrentItem] = useState({
    name: "",
    price: "",
    warrantyDuration: ""
  });
  useEffect(() => {
    loadInvoices();
    loadProjects();
  }, []);
  const authHeaders = (json = false) => {
    const token = localStorage.getItem("token");
    return {
      Authorization: `Bearer ${token}`,
      ...(json ? {
        "Content-Type": "application/json"
      } : {})
    };
  };
  const loadInvoices = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/designer/invoices`, {
        headers: authHeaders()
      });
      const data = await res.json();
      setInvoices(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Designer invoices load fail:", err);
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  };
  const loadProjects = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/designer/projects`, {
        headers: authHeaders()
      });
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Designer projects load fail:", err);
      setProjects([]);
    }
  };
  const handleProjectSelect = e => {
    const selected = projects.find(p => p._id === e.target.value);
    if (!selected) return;
    setFormData({
      ...formData,
      projectId: selected._id,
      projectName: selected.name || "",
      customerId: selected.customer?._id || selected.customer || ""
    });
  };
  const handleAddItem = () => {
    if (!currentItem.name || !currentItem.price) return;
    setFormData({
      ...formData,
      items: [...formData.items, currentItem],
      amount: Number(formData.amount || 0) + Number(currentItem.price)
    });
    setCurrentItem({
      name: "",
      price: "",
      warrantyDuration: ""
    });
  };
  const handleSubmitInvoice = async e => {
    e.preventDefault();
    if (!formData.customerId) {
      alert("❌ Error: Is project mein customer nahi mila. Pehle project ko sahi se select karein.");
      return;
    }
    try {
      const res = await fetch(`${BASE_URL}/api/designer/invoices`, {
        method: "POST",
        headers: authHeaders(true),
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowModal(false);
        loadInvoices();
        setFormData({
          projectId: "",
          projectName: "",
          customerId: "",
          amount: "",
          dueDate: "",
          items: []
        });
      } else {
        const err = await res.json().catch(() => ({}));
        alert("❌ Error: " + (err.message || "Invoice create nahi hua"));
      }
    } catch (err) {
      console.error(err);
      alert("❌ Network error");
    }
  };
  if (loading) return <div className="flex flex-col items-center justify-center min-h-screen bg-transparent">
      <div className="animate-spin rounded-full h-10 w-10 border-2 border-t-white/80 border-white/10 mb-3"></div>
      <p className="text-white/40 text-[10px] tracking-widest uppercase font-black">Syncing Ledger...</p>
    </div>;
  return <div className="min-h-screen bg-transparent text-white/90 pb-12 pt-6">
      <div className="max-w-5xl mx-auto px-4 space-y-6">
        
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--color-border-glass-subtle)] pb-4">
          <div>
            <h1 className="text-xl font-bold tracking-wide uppercase text-white">Invoices Statement</h1>
            <p className="text-xs text-white/40 font-medium mt-1">Apne projects ke liye milestone invoices banayein aur track karein.</p>
          </div>
          <button type="button" onClick={() => setShowModal(true)} className="px-5 py-2.5 bg-white text-[#152530] font-black tracking-wide text-xs border border-white hover:bg-white/90 self-start sm:self-auto">
            ➕ Create Invoice
          </button>
        </div>

        
        <div className="bg-[var(--color-glass-sidebar)] backdrop-blur-md rounded-2xl overflow-hidden border border-[var(--color-border-glass-subtle)] shadow-[var(--shadow-glass-depth)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-black/20 text-white/40 text-[10px] font-bold uppercase tracking-widest border-b border-[var(--color-border-glass-subtle)]">
                  <th className="p-4 font-bold">Invoice ID</th>
                  <th className="p-4 font-bold">Project Target</th>
                  <th className="p-4 font-bold">Client Identity</th>
                  <th className="p-4 font-bold">Amount Statement</th>
                  <th className="p-4 font-bold text-right">Status Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {invoices.length === 0 ? <tr>
                    <td colSpan="5" className="p-8 text-center text-white/30 font-medium tracking-wide">
                      No invoices issued inside this layout instance.
                    </td>
                  </tr> : invoices.map(inv => <tr key={inv._id} className="hover:bg-white/5 transition-colors duration-150">
                    <td className="p-4 font-bold text-white tracking-wider">#{inv.invoiceNumber || "INV-LOG"}</td>
                    <td className="p-4 text-white/70 font-medium">{inv.project?.name || inv.projectName || "—"}</td>
                    <td className="p-4 text-white/60 font-medium">{inv.customer?.name || "Unassigned"}</td>
                    <td className="p-4 font-bold text-white">₹{inv.amount?.toLocaleString("en-IN")}</td>
                    <td className="p-4 text-right">
                      <span className={`inline-block px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest ${inv.status === "paid" ? "bg-[var(--color-glass-slider)] border border-[var(--color-border-glass-light)]/30 text-white" : "bg-black/20 border border-white/5 text-white/50"}`}>
                        {inv.status || "unpaid"}
                      </span>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      
      {showModal && <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <form onSubmit={handleSubmitInvoice} className="bg-[#1b2b36] border border-[var(--color-border-glass-light)]/20 rounded-2xl max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl text-white/90">
            <div className="border-b border-white/10 pb-3">
              <h2 className="text-sm font-bold uppercase tracking-widest text-white">New Milestone Invoice</h2>
            </div>

            
            <div className="space-y-1.5">
              <label className="text-[10px] text-white/40 font-bold uppercase tracking-widest block pl-1">Target Project</label>
              <select onChange={handleProjectSelect} className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-xs outline-none focus:border-white/30 text-white font-medium cursor-pointer" required>
                <option value="" className="bg-[#1b2b36]">-- Select Target Pipeline --</option>
                {projects.map(p => <option key={p._id} value={p._id} className="bg-[#1b2b36]">{p.name}</option>)}
              </select>
            </div>

            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] text-white/40 font-bold uppercase tracking-widest block pl-1">Selected Name</label>
                <input type="text" value={formData.projectName} readOnly className="w-full bg-black/10 border border-white/5 text-white/40 rounded-xl p-3 text-xs outline-none cursor-not-allowed font-medium" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] text-white/40 font-bold uppercase tracking-widest block pl-1">Settlement Due Date</label>
                <input type="date" value={formData.dueDate} onChange={e => setFormData({
              ...formData,
              dueDate: e.target.value
            })} className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-xs outline-none focus:border-white/30 text-white font-medium" required />
              </div>
            </div>

            
            <div className="border-t border-white/5 pt-4 space-y-3">
              <label className="text-[10px] text-white/80 font-black uppercase tracking-widest block pl-1">Build Breakdown Items</label>
              
              <div className="flex gap-2">
                <input type="text" placeholder="Item Specification Name" value={currentItem.name} onChange={e => setCurrentItem({
              ...currentItem,
              name: e.target.value
            })} className="flex-1 bg-black/30 border border-white/10 rounded-xl p-2.5 text-xs outline-none focus:border-white/30 text-white placeholder-white/20" />
                <input type="number" placeholder="Cost (₹)" value={currentItem.price || ''} onChange={e => setCurrentItem({
              ...currentItem,
              price: Number(e.target.value)
            })} className="w-28 bg-black/30 border border-white/10 rounded-xl p-2.5 text-xs outline-none focus:border-white/30 text-white placeholder-white/20" />
              </div>
              
              <div className="flex gap-2">
                <input type="text" placeholder="Warranty Flag (e.g. 2 Years Coverage) — Optional" value={currentItem.warrantyDuration} onChange={e => setCurrentItem({
              ...currentItem,
              warrantyDuration: e.target.value
            })} className="flex-1 bg-black/30 border border-white/10 rounded-xl p-2.5 text-xs outline-none focus:border-white/30 text-white placeholder-white/20" />
                <button type="button" onClick={handleAddItem} className="bg-white/10 hover:bg-white/10 text-white border border-white/20 text-xs px-4 rounded-xl font-bold transition duration-150">Add</button>
              </div>

              
              <div className="bg-black/20 rounded-xl p-2 max-h-28 overflow-y-auto space-y-1.5 border border-white/5">
                {formData.items.length === 0 ? <p className="text-[10px] text-white/20 text-center py-2 uppercase tracking-wide font-medium">No items inside manifest</p> : formData.items.map((it, idx) => <div key={idx} className="flex justify-between items-center text-[11px] text-white/70 bg-black/20 border border-white/5 px-3 py-2 rounded-lg shadow-inner">
                    <span className="font-medium truncate max-w-[200px]">{it.name}</span>
                    <span className="flex items-center gap-2 flex-shrink-0">
                      {it.warrantyDuration && <span className="text-[9px] bg-[var(--color-glass-leads)] border border-white/10 text-white px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider">{it.warrantyDuration}</span>}
                      <span className="text-white font-bold">₹{it.price}</span>
                    </span>
                  </div>)}
              </div>
            </div>

            
            <div className="pt-4 flex justify-between items-center border-t border-white/10">
              <span className="text-sm font-black text-white tracking-wide">Total Manifest: ₹{(formData.amount || 0).toLocaleString("en-IN")}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-white/10 hover:bg-white/5 text-white/70 text-xs font-bold rounded-xl transition">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-white text-[#152530] border-white hover:bg-white/90 text-xs font-black uppercase tracking-wider rounded-xl transition">Issue Bill</button>
              </div>
            </div>
          </form>
        </div>}
    </div>;
};
export default Invoices;
