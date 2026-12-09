import { useState, useEffect } from "react";
const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    date: "",
    time: "",
    note: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [rescheduleId, setRescheduleId] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({
    date: "",
    time: ""
  });
  const [rescheduling, setRescheduling] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  useEffect(() => {
    fetchAppointments();
  }, []);
  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/appointments`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  const handleBook = async () => {
    if (!form.date || !form.time) {
      setMessage("Date and time are required!");
      return;
    }
    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        setMessage("Appointment booked! Admin will assign a designer soon. ✅");
        setShowForm(false);
        setForm({
          date: "",
          time: "",
          note: ""
        });
        fetchAppointments();
      } else {
        const err = await res.json();
        setMessage(err.message || "Error booking appointment.");
      }
    } catch {
      setMessage("Error booking appointment.");
    } finally {
      setSubmitting(false);
      setTimeout(() => setMessage(""), 4000);
    }
  };
  const handleReschedule = async apptId => {
    if (!rescheduleForm.date || !rescheduleForm.time) {
      setMessage("New date and time are required!");
      return;
    }
    setRescheduling(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/appointments/${apptId}/reschedule`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(rescheduleForm)
      });
      if (res.ok) {
        setAppointments(prev => prev.map(a => a._id === apptId ? {
          ...a,
          date: rescheduleForm.date,
          time: rescheduleForm.time,
          status: "pending"
        } : a));
        setMessage("Appointment reschedule ho gayi! ✅");
        setRescheduleId(null);
        setRescheduleForm({
          date: "",
          time: ""
        });
      } else {
        const err = await res.json();
        setMessage(err.message || "Error rescheduling.");
      }
    } catch {
      setMessage("Error rescheduling.");
    } finally {
      setRescheduling(false);
      setTimeout(() => setMessage(""), 4000);
    }
  };
  const handleDelete = async apptId => {
    setDeletingId(apptId);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/appointments/${apptId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        setAppointments(prev => prev.filter(a => a._id !== apptId));
        setMessage("Appointment delete ho gayi! 🗑️");
      } else {
        const err = await res.json().catch(() => ({}));
        setMessage(err.message || "Error deleting appointment.");
      }
    } catch {
      setMessage("Error deleting appointment.");
    } finally {
      setDeletingId(null);
      setTimeout(() => setMessage(""), 4000);
    }
  };
  useEffect(() => {
    const completedOnes = appointments.filter(a => a.status === "completed");
    if (completedOnes.length === 0) return;
    const timers = completedOnes.map(appt => setTimeout(() => {
      handleDelete(appt._id);
    }, 5000));
    return () => timers.forEach(t => clearTimeout(t));
  }, [appointments]);
  const statusConfig = {
    pending: {
      label: "Pending — Admin Review",
      class: "bg-surface  border "
    },
    assigned: {
      label: "Designer Assigned",
      class: "  border "
    },
    confirmed: {
      label: "Confirmed",
      class: "  border "
    },
    cancelled: {
      label: "Cancelled",
      class: "bg-surface  border "
    },
    completed: {
      label: "Completed",
      class: "  border "
    }
  };
  if (loading) return <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" />
    </div>;
  return <div className="min-h-screen p-6 bg-paper text-ink">

      
      <div className="mb-8">
        <h1 className="text-3xl font-black tracking-tight">Appointments</h1>
        <p className="mt-1 text-sm">Track your designer meetings here</p>
      </div>

      <div className="flex justify-end mb-6">
        
        <span role="button" tabIndex={0} onClick={() => setShowForm(!showForm)} onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') setShowForm(!showForm);
      }} className={`px-5 py-2.5 rounded-xl font-bold text-sm shadow-sm transition cursor-pointer select-none outline-none ${showForm ? "bg-brand text-surface border border-brand" : "bg-surface text-ink border border-line hover:bg-brand-soft hover:text-brand"}`}>
          {showForm ? "✕ Close Form" : "+ Book Appointment"}
        </span>
      </div>

      {message && <div className="mb-4 p-4 rounded-xl text-sm font-semibold border shadow-sm">{message}</div>}

      
      {showForm && <div className="bg-surface text-ink border border-line shadow-md rounded-2xl p-6 mb-6 space-y-4">
          <h2 className="text-lg font-black">New Appointment Request</h2>
          <p className="text-xs">Admin will assign the best designer for you.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-xs block mb-1">Date</label>
              <input type="date" value={form.date} onChange={e => setForm({
            ...form,
            date: e.target.value
          })} className="w-full bg-surface text-ink placeholder:text-muted px-4 py-2.5 rounded-xl border border-line text-sm focus:outline-none focus:border-brand transition" />
            </div>
            <div>
              <label className="font-semibold text-xs block mb-1">Time</label>
              <input type="time" value={form.time} onChange={e => setForm({
            ...form,
            time: e.target.value
          })} className="w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none transition" />
            </div>
            <div className="sm:col-span-2">
              <label className="font-semibold text-xs block mb-1">Note (Optional)</label>
              <input type="text" value={form.note} placeholder="Koi bhi requirement..." onChange={e => setForm({
            ...form,
            note: e.target.value
          })} className="w-full bg-surface text-ink placeholder:text-muted px-4 py-3 rounded-xl border border-line text-sm focus:outline-none focus:border-brand transition" />
            </div>
          </div>
          <span role="button" tabIndex={0} onClick={!submitting ? handleBook : undefined} onKeyDown={e => {
        if ((e.key === 'Enter' || e.key === ' ') && !submitting) handleBook();
      }} className={`sy-button-primary px-6 py-2.5 rounded-xl font-bold text-sm transition shadow-sm inline-block cursor-pointer select-none ${submitting ? "opacity-50 pointer-events-none" : ""}`}>
            {submitting ? "Booking..." : "Submit Request"}
          </span>
        </div>}

      
      {appointments.length === 0 ? <div className="text-center py-20 rounded-2xl border shadow-sm">
          <p className="text-5xl mb-3 opacity-60">📅</p>
          <p className="font-medium">There is no appointment right now.</p>
        </div> : <div className="space-y-4">
          {appointments.map(appt => <div key={appt._id} className="bg-surface text-ink border border-line rounded-2xl p-5 space-y-4 shadow-sm transition hover:shadow-md">
              <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div>
                  <p className="font-bold text-base">
                    {appt.designer ? `👤 ${appt.designer.name}` : "⏳ Designer assign hone ka wait karein"}
                  </p>
                  {appt.designer?.email && <p className="text-xs mt-0.5">{appt.designer.email}</p>}
                  <p className="text-sm font-medium mt-2">
                    📅 {new Date(appt.date).toLocaleDateString("en-IN")} &nbsp;&nbsp;⏰ {appt.time}
                  </p>
                  {appt.note && <p className="text-xs italic mt-1.5 px-3 py-1.5 border rounded-lg inline-block">Note: {appt.note}</p>}
                </div>
                <div className="flex flex-col items-start sm:items-end gap-2.5">
                  <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide whitespace-nowrap ${statusConfig[appt.status]?.class || "bg-surface "}`}>
                    {statusConfig[appt.status]?.label || appt.status}
                  </span>
                  <div className="flex gap-2 select-none">
                    
                    {["pending", "assigned", "cancelled"].includes(appt.status) && <span role="button" tabIndex={0} onClick={() => {
                setRescheduleId(rescheduleId === appt._id ? null : appt._id);
                setRescheduleForm({
                  date: "",
                  time: ""
                });
              }} onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setRescheduleId(rescheduleId === appt._id ? null : appt._id);
                  setRescheduleForm({
                    date: "",
                    time: ""
                  });
                }
              }} className="text-xs font-bold px-3 py-1.5 rounded-xl bg-surface bg-surface border transition cursor-pointer">
                        🔄 Reschedule
                      </span>}
                    
                    <span role="button" tabIndex={0} onClick={deletingId !== appt._id ? () => handleDelete(appt._id) : undefined} onKeyDown={e => {
                if ((e.key === 'Enter' || e.key === ' ') && deletingId !== appt._id) handleDelete(appt._id);
              }} className={`text-xs font-bold px-3 py-1.5 rounded-xl    border  transition cursor-pointer ${deletingId === appt._id ? "opacity-50 pointer-events-none" : ""}`}>
                      {deletingId === appt._id ? "Deleting..." : "🗑️ Delete"}
                    </span>
                  </div>
                </div>
              </div>

              
              {rescheduleId === appt._id && <div className="rounded-xl p-4 space-y-3 border shadow-inner">
                  <p className="text-xs font-black uppercase tracking-wider">🔄 Set New Date & Time</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-xs block mb-1">Nai Date</label>
                      <input type="date" value={rescheduleForm.date} onChange={e => setRescheduleForm({
                ...rescheduleForm,
                date: e.target.value
              })} className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none transition" />
                    </div>
                    <div>
                      <label className="font-semibold text-xs block mb-1">Nai Time</label>
                      <input type="time" value={rescheduleForm.time} onChange={e => setRescheduleForm({
                ...rescheduleForm,
                time: e.target.value
              })} className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none transition" />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1 select-none">
                    <span role="button" tabIndex={0} onClick={!rescheduling ? () => handleReschedule(appt._id) : undefined} onKeyDown={e => {
              if ((e.key === 'Enter' || e.key === ' ') && !rescheduling) handleReschedule(appt._id);
            }} className={`   text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition cursor-pointer ${rescheduling ? "opacity-50 pointer-events-none" : ""}`}>
                      {rescheduling ? "Saving..." : "Confirm Reschedule"}
                    </span>
                    <span role="button" tabIndex={0} onClick={() => setRescheduleId(null)} onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') setRescheduleId(null);
            }} className="bg-surface bg-surface text-xs font-bold px-4 py-2 rounded-xl border transition cursor-pointer">
                      Cancel
                    </span>
                  </div>
                </div>}
            </div>)}
        </div>}
    </div>;
};
export default Appointments;
