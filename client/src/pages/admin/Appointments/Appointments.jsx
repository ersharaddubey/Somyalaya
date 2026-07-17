import { useState, useEffect } from "react";
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const statusConfig = {
  pending: {
    label: "Pending",
    class: "bg-white/5 border-white/20 text-amber-400"
  },
  assigned: {
    label: "Assigned",
    class: "bg-glass-projects border-border-glass-subtle text-white/90"
  },
  rescheduled: {
    label: "Rescheduled",
    class: "bg-glass-slider border-border-glass-light text-white"
  },
  rejected_by_designer: {
    label: "Rejected by Designer",
    class: "bg-red-500/10 border-red-500/30 text-red-400"
  },
  confirmed: {
    label: "Confirmed",
    class: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
  },
  cancelled: {
    label: "Cancelled",
    class: "bg-white/5 border-white/10 text-white/40"
  },
  completed: {
    label: "Completed",
    class: "bg-glass-leads border-border-glass-light text-white"
  }
};
const AppointmentCard = ({
  appt,
  designers,
  selectedDesigner,
  setSelectedDesigner,
  handleAssign,
  handleStatus,
  assigning,
  highlight
}) => <div className={`rounded-2xl p-5 space-y-3 border transition-all duration-200 ${highlight ? "bg-red-500/5 border-red-500/20 shadow-lg shadow-red-500/2" : "bg-glass-sidebar border-border-glass-subtle shadow-glass-depth hover:-translate-y-0.5"}`}>
    <div className="flex justify-between items-start gap-3 flex-wrap">
      <div>
        <p className="font-black text-white uppercase tracking-wide text-base">👤 {appt.customer?.name || "N/A"}</p>
        <p className="text-white/40 text-xs font-semibold tracking-wider mt-0.5">{appt.customer?.email}</p>
        <p className="text-white/80 text-sm font-bold uppercase tracking-wide mt-3">
          📅 {new Date(appt.date).toLocaleDateString("en-IN")} &nbsp;&nbsp;⏱ {appt.time}
        </p>
        
        {appt.note && <p className="text-white/60 text-xs italic mt-2 bg-black/10 p-3 rounded-xl border border-border-glass-subtle/40 inline-block">
            Notes: {appt.note}
          </p>}
        
        {highlight && appt.status === "rescheduled" && <p className="text-white text-[10px] font-black mt-3 uppercase tracking-widest bg-glass-slider border border-border-glass-light px-3 py-1.5 rounded-lg inline-block">
            🔄 Customer ne reschedule kiya — designer reassign karo
          </p>}
        {highlight && appt.status === "rejected_by_designer" && <p className="text-red-400 text-[10px] font-black mt-3 uppercase tracking-widest bg-red-500/10 border border-red-500/30 px-3 py-1.5 rounded-lg inline-block">
            🚫 Designer ne reject kiya — dusra designer assign karo
          </p>}
      </div>
      
      <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-md border whitespace-nowrap ${statusConfig[appt.status]?.class}`}>
        {statusConfig[appt.status]?.label}
      </span>
    </div>

    {(appt.status === "pending" || appt.status === "rescheduled" || appt.status === "rejected_by_designer") && <div className="flex gap-2 items-center pt-4 border-t border-border-glass-subtle/50 flex-wrap">
        <select value={selectedDesigner[appt._id] || ""} onChange={e => setSelectedDesigner(prev => ({
      ...prev,
      [appt._id]: e.target.value
    }))} className="flex-1 min-w-[200px] px-3 py-2.5 rounded-xl bg-white/5 border border-border-glass-subtle text-white text-sm focus:outline-none focus:border-border-glass-light transition font-medium [&>option]:bg-[#1c2e3b]">
          <option value="" className="text-white/40">Designer select karo...</option>
          {designers.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>
        
        
        <div role="button" tabIndex={assigning === appt._id ? -1 : 0} onClick={() => {
      if (assigning !== appt._id) handleAssign(appt._id);
    }} onKeyDown={e => {
      if (assigning !== appt._id && (e.key === 'Enter' || e.key === ' ')) handleAssign(appt._id);
    }} className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all duration-200 cursor-pointer select-none ${assigning === appt._id ? 'opacity-40 cursor-not-allowed bg-white/5 border-border-glass-subtle text-white/40' : 'bg-white text-[#152530] border-white hover:bg-white/90 shadow-glass-depth'}`}>
          {assigning === appt._id ? "..." : "Assign"}
        </div>
        
        <div role="button" tabIndex={0} onClick={() => handleStatus(appt._id, "cancelled")} onKeyDown={e => {
      if (e.key === 'Enter' || e.key === ' ') handleStatus(appt._id, "cancelled");
    }} className="px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-white/5 text-red-400 border border-border-glass-subtle hover:bg-red-500/10 hover:border-red-500/30 transition cursor-pointer select-none">
          Cancel
        </div>
      </div>}

    {appt.designer && appt.status === "assigned" && <div className="pt-4 border-t border-border-glass-subtle/50 flex justify-between items-center">
        <p className="text-xs font-semibold text-white/50 uppercase tracking-wider">
          🎨 <span className="text-white font-black tracking-wide">{appt.designer.name}</span> assigned
        </p>
        <div role="button" tabIndex={0} onClick={() => handleStatus(appt._id, "cancelled")} onKeyDown={e => {
      if (e.key === 'Enter' || e.key === ' ') handleStatus(appt._id, "cancelled");
    }} className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-white/5 text-red-400 border border-border-glass-subtle hover:bg-red-500/10 transition cursor-pointer select-none">
          Cancel
        </div>
      </div>}
  </div>;
export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [designers, setDesigners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(null);
  const [selectedDesigner, setSelectedDesigner] = useState({});
  const [message, setMessage] = useState("");
  const token = localStorage.getItem("token");
  useEffect(() => {
    fetchAll();
  }, []);
  const fetchAll = async () => {
    try {
      const [apptRes, designerRes] = await Promise.all([fetch(`${BASE}/api/admin/appointments`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }), fetch(`${BASE}/api/admin/appointments/designers`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })]);
      const [appts, dsigners] = await Promise.all([apptRes.json(), designerRes.json()]);
      setAppointments(Array.isArray(appts) ? appts : []);
      setDesigners(Array.isArray(dsigners) ? dsigners : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  const handleAssign = async apptId => {
    const designerId = selectedDesigner[apptId];
    if (!designerId) return setMessage("Pehle designer select karo!");
    const designer = designers.find(d => d._id === designerId);
    setAppointments(prev => prev.map(a => a._id === apptId ? {
      ...a,
      designer,
      status: "assigned"
    } : a));
    setAssigning(apptId);
    try {
      const res = await fetch(`${BASE}/api/admin/appointments/${apptId}/assign`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          designerId
        })
      });
      if (res.ok) {
        setMessage("Designer assign ho gaya! ✅");
      } else {
        const e = await res.json();
        setMessage(e.message);
        fetchAll();
      }
    } catch {
      setMessage("Error assigning designer.");
      fetchAll();
    } finally {
      setAssigning(null);
      setTimeout(() => setMessage(""), 3000);
    }
  };
  const handleStatus = async (apptId, status) => {
    setAppointments(prev => prev.map(a => a._id === apptId ? {
      ...a,
      status
    } : a));
    try {
      const res = await fetch(`${BASE}/api/admin/appointments/${apptId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status
        })
      });
      if (!res.ok) fetchAll();else setMessage("Status updated! ✅");
    } catch {
      setMessage("Error updating status.");
      fetchAll();
    }
    setTimeout(() => setMessage(""), 3000);
  };
  const rescheduled = appointments.filter(a => a.status === "rescheduled");
  const pending = appointments.filter(a => a.status === "pending");
  const assigned = appointments.filter(a => a.status === "assigned");
  const rejectedByDsgn = appointments.filter(a => a.status === "rejected_by_designer");
  const others = appointments.filter(a => !["pending", "assigned", "rescheduled", "rejected_by_designer"].includes(a.status));
  const cardProps = {
    designers,
    selectedDesigner,
    setSelectedDesigner,
    handleAssign,
    handleStatus,
    assigning
  };
  if (loading) return <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-t border-t-white/60 border-white/10" />
    </div>;
  return <div className="max-w-6xl mx-auto space-y-8">
      
      <div>
        <div className="text-[10px] text-white/50 font-black uppercase tracking-[0.3em] mb-1">Admin / Appointments</div>
        <h1 className="text-3xl font-black uppercase tracking-wide text-white">Appointment Control</h1>
        <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mt-1">Customer requests dekho aur designer assign karo.</p>
      </div>

      {message && <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-black uppercase tracking-widest shadow-md">
          {message}
        </div>}

      
      {rejectedByDsgn.length > 0 && <div>
          <h2 className="text-[10px] font-black uppercase tracking-[0.25em] text-red-400 mb-4 flex items-center gap-2">
            🚫 Rejected by Designer — Reassign Karo
            <span className="bg-red-500/20 border border-red-500/30 text-red-400 text-[10px] px-2 py-0.5 rounded-md font-black">
              {rejectedByDsgn.length}
            </span>
          </h2>
          <div className="space-y-4">
            {rejectedByDsgn.map(a => <AppointmentCard key={a._id} appt={a} highlight={true} {...cardProps} />)}
          </div>
        </div>}

      
      {rescheduled.length > 0 && <div>
          <h2 className="text-[10px] font-black uppercase tracking-[0.25em] text-white/50 mb-4 flex items-center gap-2">
            🔄 Rescheduled — Reassign Karo
            <span className="bg-glass-slider border border-border-glass-light text-white text-[10px] px-2 py-0.5 rounded-md font-black">{rescheduled.length}</span>
          </h2>
          <div className="space-y-4">
            {rescheduled.map(a => <AppointmentCard key={a._id} appt={a} highlight={true} {...cardProps} />)}
          </div>
        </div>}

      
      {pending.length > 0 && <div>
          <h2 className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-400 mb-4 flex items-center gap-2">
            ⏳ Pending — Assign Karo
            <span className="bg-white/5 border border-white/10 text-amber-400 text-[10px] px-2 py-0.5 rounded-md font-black">{pending.length}</span>
          </h2>
          <div className="space-y-4">
            {pending.map(a => <AppointmentCard key={a._id} appt={a} {...cardProps} />)}
          </div>
        </div>}

      
      {assigned.length > 0 && <div>
          <h2 className="text-[10px] font-black uppercase tracking-[0.25em] text-white/40 mb-4 flex items-center gap-2">
            🎨 Assigned — Designer ke Paas
            <span className="bg-glass-projects border border-border-glass-subtle text-white/90 text-[10px] px-2 py-0.5 rounded-md font-black">{assigned.length}</span>
          </h2>
          <div className="space-y-4">
            {assigned.map(a => <AppointmentCard key={a._id} appt={a} {...cardProps} />)}
          </div>
        </div>}

      
      {others.length > 0 && <div>
          <h2 className="text-[10px] font-black uppercase tracking-[0.25em] text-white/30 mb-4">📋 History Log</h2>
          <div className="space-y-4">
            {others.map(a => <AppointmentCard key={a._id} appt={a} {...cardProps} />)}
          </div>
        </div>}

      {appointments.length === 0 && <div className="text-center py-20 border border-dashed border-border-glass-subtle bg-glass-sidebar rounded-2xl shadow-glass-depth">
          <p className="text-3xl mb-3 opacity-40">📅</p>
          <p className="text-white/40 text-xs uppercase tracking-widest font-black">Koi appointment nahi abhi</p>
        </div>}
    </div>;
}
