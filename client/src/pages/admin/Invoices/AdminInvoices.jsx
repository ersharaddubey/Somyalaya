import { useState, useEffect } from "react";
import authFetch from '../../../utils/authFetch';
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
      const res = await authFetch(`${BASE_URL}/api/admin/invoices`, {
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
      const res = await authFetch(`${BASE_URL}/api/admin/invoices/projects`, {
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
      const res = await authFetch(`${BASE_URL}/api/admin/invoices/create`, {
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
  return <div className="min-h-screen p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight">Invoice Control Center</h1>
          <p className="text-xs mt-1">Platform ke saare payment milestones aur dynamic logs monitor karein.</p>
        </div>
        <button onClick={() => setShowModal(prev => !prev)} className="text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-xl shadow-sm transition">
          {showModal ? '✕ Cancel' : '➕ Generate Invoice'}
        </button>
      </div>

      {/* INLINE ADD SECTION — same page, no popup overlay (Slider Manager style) */}
      {showModal && <form onSubmit={handleSubmitInvoice} className="border-2 rounded-3xl p-6 space-y-4 shadow-md mb-8">
            <h2 className="text-lg font-black uppercase tracking-wider">🆕 New Milestone Invoice</h2>

            
            <div>
              <label className="text-[10px] font-bold uppercase block mb-1">Select Project</label>
              <select onChange={handleProjectSelect} className="w-full border rounded-xl p-2.5 text-xs outline-none" required>
                <option value="">-- Project Chunein --</option>
                {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>

            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase block mb-1">Project Name</label>
                <input type="text" value={formData.projectName} readOnly className="w-full bg-surface border rounded-xl p-2.5 text-xs outline-none cursor-not-allowed" />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase block mb-1">Due Date</label>
                <input type="date" value={formData.dueDate} onChange={e => setFormData({
              ...formData,
              dueDate: e.target.value
            })} className="w-full border rounded-xl p-2.5 text-xs outline-none" required />
              </div>
            </div>

            
            <div className="border-t pt-3">
              <label className="text-[10px] font-black uppercase block mb-2">Build Breakdown Items</label>
             <div className="flex gap-2 mb-2">
                <input type="text" placeholder="Item Name" value={currentItem.name} onChange={e => setCurrentItem({
              ...currentItem,
              name: e.target.value
            })} className="flex-1 border rounded-xl p-2 text-xs outline-none" />
                <input type="number" placeholder="Price" value={currentItem.price} onChange={e => setCurrentItem({
              ...currentItem,
              price: Number(e.target.value)
            })} className="w-24 border rounded-xl p-2 text-xs outline-none" />
              </div>
              <div className="flex gap-2 mb-2">
                <input type="text" placeholder="Warranty (e.g. 2 years) — optional" value={currentItem.warrantyDuration} onChange={e => setCurrentItem({
              ...currentItem,
              warrantyDuration: e.target.value
            })} className="flex-1 border rounded-xl p-2 text-xs outline-none" />
                <button type="button" onClick={handleAddItem} className="bg-surface bg-surface text-xs px-4 rounded-xl font-medium transition">Add</button>
              </div>
              <div className="rounded-xl p-2 max-h-24 overflow-y-auto space-y-1 border">
                {formData.items.map((it, idx) => <div key={idx} className="flex justify-between items-center text-[11px] border px-2 py-1.5 rounded-lg shadow-sm">
                    <span>{it.name}</span>
                    <span className="flex items-center gap-2">
                      {it.warrantyDuration && <span className="text-[9px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wide">{it.warrantyDuration}</span>}
                      <span className="font-bold">₹{it.price}</span>
                    </span>
                  </div>)}
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center border-t">
              <span className="text-sm font-black">Total: ₹{formData.amount || 0}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="bg-surface bg-surface text-xs px-4 py-2 rounded-xl font-medium transition">Cancel</button>
                <button type="submit" className="text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition">Issue Bill</button>
              </div>
            </div>
          </form>}

      <div className="border rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-surface text-[10px] font-black uppercase tracking-wider border-b">
              <th className="p-4">Invoice No</th>
              <th className="p-4">Project</th>
              <th className="p-4">Client</th>
              <th className="p-4">Designer</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {invoices.length === 0 ? <tr>
                <td colSpan="6" className="p-8 text-center text-xs">No invoice found</td>
              </tr> : invoices.map(inv => <tr key={inv._id} className="transition">
                <td className="p-4 font-bold">#{inv.invoiceNumber}</td>
                <td className="p-4">{inv.projectName}</td>
                <td className="p-4">{inv.customer?.name || "N/A"}</td>
                <td className="p-4">{inv.designer?.name || "N/A"}</td>
                <td className="p-4 font-bold">₹{inv.amount?.toLocaleString("en-IN")}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${inv.status === "paid" ? " " : " "}`}>
                    {inv.status}
                  </span>
                </td>
              </tr>)}
          </tbody>
        </table>
      </div>

    </div>;
};
export default AdminInvoices;
