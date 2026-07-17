import { useState, useEffect } from "react";
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const AdminInvoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    projectId: "",
    projectName: "",
    customerId: "",
    designerId: "",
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
    loadAllPlatformInvoices();
    loadProjects();
  }, []);
  const loadAllPlatformInvoices = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE_URL}/api/admin/invoices`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      setInvoices(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Admin load logs fail:", err);
    }
  };
  const loadProjects = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE_URL}/api/admin/invoices/projects`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Projects load fail:", err);
    }
  };
  const handleProjectSelect = e => {
    const selected = projects.find(p => p._id === e.target.value);
    if (!selected) return;
    setFormData({
      ...formData,
      projectId: selected._id,
      projectName: selected.name || "",
      customerId: selected.customer?._id || selected.customer || "",
      designerId: selected.designer?._id || selected.designer || ""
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
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE_URL}/api/admin/invoices/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowModal(false);
        loadAllPlatformInvoices();
        setFormData({
          projectId: "",
          projectName: "",
          customerId: "",
          designerId: "",
          amount: "",
          dueDate: "",
          items: []
        });
      } else {
        const err = await res.json();
        alert("❌ Error: " + err.message);
      }
    } catch (err) {
      console.error(err);
    }
  };
  return <div className="min-h-screen bg-babyblossom text-obsidianplum p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-obsidianplum">Invoice Control Center</h1>
          <p className="text-greycarmine text-xs mt-1">Platform ke saare payment milestones aur dynamic logs monitor karein.</p>
        </div>
<<<<<<< HEAD
        <button onClick={() => setShowModal(prev => !prev)} className="bg-creamypeach hover:bg-creamypeach text-white text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-xl shadow-sm transition">
          {showModal ? '✕ Cancel' : '➕ Generate Invoice'}
        </button>
      </div>

      {/* INLINE ADD SECTION — same page, no popup overlay (Slider Manager style) */}
      {showModal && <form onSubmit={handleSubmitInvoice} className="bg-babyblossom border-2 border-creamypeach rounded-3xl p-6 space-y-4 shadow-md text-obsidianplum mb-8">
            <h2 className="text-lg font-black uppercase tracking-wider text-creamypeach">🆕 New Milestone Invoice</h2>
=======
        <button onClick={() => setShowModal(true)} className="bg-creamypeach hover:bg-creamypeach text-white text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-xl shadow-sm transition">
          ➕ Generate Invoice
        </button>
      </div>

      
      <div className="bg-babyblossom border border-onionwhite rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-onionwhite text-greycarmine text-[10px] font-black uppercase tracking-wider border-b border-onionwhite">
              <th className="p-4">Invoice No</th>
              <th className="p-4">Project</th>
              <th className="p-4">Client</th>
              <th className="p-4">Designer</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.length === 0 ? <tr>
                <td colSpan="6" className="p-8 text-center text-greycarmine/70 text-xs">Koi invoice nahi mila</td>
              </tr> : invoices.map(inv => <tr key={inv._id} className="hover:bg-babyblossom/80 transition">
                <td className="p-4 font-bold text-obsidianplum">#{inv.invoiceNumber}</td>
                <td className="p-4 text-greycarmine">{inv.projectName}</td>
                <td className="p-4 text-greycarmine">{inv.customer?.name || "N/A"}</td>
                <td className="p-4 text-greycarmine">{inv.designer?.name || "N/A"}</td>
                <td className="p-4 font-bold text-creamypeach">₹{inv.amount?.toLocaleString("en-IN")}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${inv.status === "paid" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                    {inv.status}
                  </span>
                </td>
              </tr>)}
          </tbody>
        </table>
      </div>

      
      {showModal && <div className="fixed inset-0 bg-obsidianplum/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSubmitInvoice} className="bg-babyblossom border border-onionwhite rounded-3xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-xl text-obsidianplum">
            <h2 className="text-lg font-black uppercase tracking-wider text-creamypeach">New Milestone Invoice</h2>
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6

            
            <div>
              <label className="text-[10px] text-greycarmine font-bold uppercase block mb-1">Project Select Karo</label>
              <select onChange={handleProjectSelect} className="w-full bg-babyblossom border border-onionwhite rounded-xl p-2.5 text-xs focus:border-creamypeach-dark outline-none text-obsidianplum" required>
                <option value="">-- Project Chunein --</option>
                {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>

            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-greycarmine font-bold uppercase block mb-1">Project Name</label>
                <input type="text" value={formData.projectName} readOnly className="w-full bg-onionwhite border border-onionwhite rounded-xl p-2.5 text-xs text-greycarmine outline-none cursor-not-allowed" />
              </div>
              <div>
                <label className="text-[10px] text-greycarmine font-bold uppercase block mb-1">Due Date</label>
                <input type="date" value={formData.dueDate} onChange={e => setFormData({
              ...formData,
              dueDate: e.target.value
            })} className="w-full bg-babyblossom border border-onionwhite rounded-xl p-2.5 text-xs focus:border-creamypeach-dark outline-none text-obsidianplum" required />
              </div>
            </div>

            
            <div className="border-t border-onionwhite pt-3">
              <label className="text-[10px] text-creamypeach font-black uppercase block mb-2">Build Breakdown Items</label>
             <div className="flex gap-2 mb-2">
                <input type="text" placeholder="Item Name" value={currentItem.name} onChange={e => setCurrentItem({
              ...currentItem,
              name: e.target.value
            })} className="flex-1 bg-babyblossom border border-onionwhite rounded-xl p-2 text-xs outline-none text-obsidianplum placeholder-slate-400" />
                <input type="number" placeholder="Price" value={currentItem.price} onChange={e => setCurrentItem({
              ...currentItem,
              price: Number(e.target.value)
            })} className="w-24 bg-babyblossom border border-onionwhite rounded-xl p-2 text-xs outline-none text-obsidianplum placeholder-slate-400" />
              </div>
              <div className="flex gap-2 mb-2">
                <input type="text" placeholder="Warranty (e.g. 2 years) — optional" value={currentItem.warrantyDuration} onChange={e => setCurrentItem({
              ...currentItem,
              warrantyDuration: e.target.value
            })} className="flex-1 bg-babyblossom border border-onionwhite rounded-xl p-2 text-xs outline-none text-obsidianplum placeholder-slate-400" />
                <button type="button" onClick={handleAddItem} className="bg-onionwhite hover:bg-onionwhite text-greycarmine text-xs px-4 rounded-xl font-medium transition">Add</button>
              </div>
              <div className="bg-babyblossom rounded-xl p-2 max-h-24 overflow-y-auto space-y-1 border border-onionwhite">
                {formData.items.map((it, idx) => <div key={idx} className="flex justify-between items-center text-[11px] text-greycarmine bg-babyblossom border border-onionwhite px-2 py-1.5 rounded-lg shadow-sm">
                    <span>{it.name}</span>
                    <span className="flex items-center gap-2">
                      {it.warrantyDuration && <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wide">{it.warrantyDuration}</span>}
                      <span className="text-creamypeach font-bold">₹{it.price}</span>
                    </span>
                  </div>)}
              </div>
<<<<<<< HEAD
=======
              <div className="bg-babyblossom rounded-xl p-2 max-h-24 overflow-y-auto space-y-1 border border-onionwhite">
                {formData.items.map((it, idx) => <div key={idx} className="flex justify-between text-[11px] text-greycarmine bg-babyblossom border border-onionwhite px-2 py-1.5 rounded-lg shadow-sm">
                    <span>{it.name}</span>
                    <span className="text-creamypeach font-bold">₹{it.price}</span>
                  </div>)}
              </div>
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
            </div>

            <div className="pt-2 flex justify-between items-center border-t border-onionwhite">
              <span className="text-sm font-black text-emerald-600">Total: ₹{formData.amount || 0}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="bg-onionwhite hover:bg-onionwhite text-greycarmine text-xs px-4 py-2 rounded-xl font-medium transition">Cancel</button>
                <button type="submit" className="bg-creamypeach hover:bg-creamypeach text-white text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition">Issue Bill</button>
              </div>
            </div>
<<<<<<< HEAD
          </form>}

      <div className="bg-babyblossom border border-onionwhite rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-onionwhite text-greycarmine text-[10px] font-black uppercase tracking-wider border-b border-onionwhite">
              <th className="p-4">Invoice No</th>
              <th className="p-4">Project</th>
              <th className="p-4">Client</th>
              <th className="p-4">Designer</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.length === 0 ? <tr>
                <td colSpan="6" className="p-8 text-center text-greycarmine/70 text-xs">Koi invoice nahi mila</td>
              </tr> : invoices.map(inv => <tr key={inv._id} className="hover:bg-babyblossom/80 transition">
                <td className="p-4 font-bold text-obsidianplum">#{inv.invoiceNumber}</td>
                <td className="p-4 text-greycarmine">{inv.projectName}</td>
                <td className="p-4 text-greycarmine">{inv.customer?.name || "N/A"}</td>
                <td className="p-4 text-greycarmine">{inv.designer?.name || "N/A"}</td>
                <td className="p-4 font-bold text-creamypeach">₹{inv.amount?.toLocaleString("en-IN")}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${inv.status === "paid" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                    {inv.status}
                  </span>
                </td>
              </tr>)}
          </tbody>
        </table>
      </div>

=======
          </form>
        </div>}
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
    </div>;
};
export default AdminInvoices;
