import React, { useEffect, useState } from 'react';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const statusColor = {
  pending: 'bg-[var(--color-border-glass-subtle)] text-white/70 border border-white/10',
  assigned: 'bg-[var(--color-glass-leads)] text-white border border-[var(--color-border-glass-light)]/30',
  confirmed: 'bg-[var(--color-glass-slider)] text-white border border-[var(--color-border-glass-light)]/40',
  cancelled: 'bg-[var(--color-glass-projects)] text-white/50 border border-white/5',
  rejected_by_designer: 'bg-[var(--color-glass-projects)] text-white/50 border border-white/5',
  completed: 'bg-white/10 text-white/80 border border-white/10',
  rescheduled: 'bg-[var(--color-glass-slider)] text-white border border-[var(--color-border-glass-light)]/50'
};
const statusLabel = {
  pending: 'Pending',
  assigned: 'Assigned',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  rejected_by_designer: 'Rejected',
  completed: 'Completed',
  rescheduled: 'Rescheduled'
};
const statusIcon = {
  pending: '🕐',
  assigned: '📋',
  confirmed: '✅',
  cancelled: '❌',
  rejected_by_designer: '🚫',
  completed: '🏁',
  rescheduled: '🔄'
};
export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({
    text: '',
    type: 'success'
  });
  const [updatingId, setUpdatingId] = useState(null);
  const token = localStorage.getItem('token');
  useEffect(() => {
    fetchAppointments();
  }, []);
  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/designer/appointments`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const d = await res.json();
      setAppointments(Array.isArray(d) ? d : []);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };
  const handleStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`${BASE}/api/designer/appointments/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status
        })
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({
          text: `Appointment ${statusLabel[status] || status} ho gaya ✅`,
          type: 'success'
        });
        await fetchAppointments();
      } else {
        setMsg({
          text: data.message || 'Update failed ❌',
          type: 'error'
        });
      }
      setTimeout(() => setMsg({
        text: '',
        type: 'success'
      }), 3000);
    } catch (err) {
      console.error('Update error:', err);
      setMsg({
        text: 'Network error ❌',
        type: 'error'
      });
    } finally {
      setUpdatingId(null);
    }
  };
  const renderActionButtons = appointment => {
    const s = (appointment.status || '').toLowerCase().trim();
    const isUpdating = updatingId === appointment._id;
    const BtnConfirm = <button key="confirm" onClick={() => handleStatus(appointment._id, 'confirmed')} disabled={isUpdating} className="text-[11px] px-3 py-1.5 bg-white text-[#152530] rounded-xl font-bold border border-white hover:bg-white/90 shadow-md transition-all duration-200 disabled:opacity-40">
        {isUpdating ? '...' : '✓ Confirm'}
      </button>;
    const BtnCancel = <button key="cancel" onClick={() => handleStatus(appointment._id, 'rejected_by_designer')} disabled={isUpdating} className="text-[11px] px-3 py-1.5 bg-white/5 text-white/90 rounded-xl font-bold border border-[var(--color-border-glass-light)] hover:bg-[var(--color-glass-projects)] shadow-sm transition-all duration-200 disabled:opacity-40">
        {isUpdating ? '...' : '✕ Reject'}
      </button>;
    const BtnDone = <button key="done" onClick={() => handleStatus(appointment._id, 'completed')} disabled={isUpdating} className="text-[11px] px-4 py-1.5 bg-white text-[#152530] rounded-xl font-bold border border-white hover:bg-white/90 shadow-md transition-all duration-200 disabled:opacity-40">
        {isUpdating ? '...' : '🏁 Mark Done'}
      </button>;
    if (s === 'pending' || s === 'assigned') {
      return <div className="flex gap-2 mt-2">
          {BtnConfirm}
          {BtnCancel}
        </div>;
    }
    if (s === 'rescheduled') {
      return <div className="flex flex-col sm:items-end gap-2 mt-2">
          <span className="text-[10px] text-white/90 font-black uppercase tracking-widest bg-[var(--color-glass-slider)] px-2.5 py-1 rounded-md border border-[var(--color-border-glass-subtle)]">
            🔄 Rescheduled by Customer
          </span>
          <div className="flex gap-2">
            {BtnConfirm}
            {BtnCancel}
          </div>
        </div>;
    }
    if (s === 'confirmed') {
      return <div className="mt-2">{BtnDone}</div>;
    }
    return null;
  };
  if (loading) return <div className="flex items-center justify-center h-64 bg-transparent">
      <div className="flex flex-col items-center gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-t-white/80 border-white/10" />
        <span className="text-xs text-white/40 uppercase tracking-widest font-black">Loading...</span>
      </div>
    </div>;
  const counts = appointments.reduce((acc, a) => {
    const s = (a.status || 'unknown').toLowerCase();
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});
  return <div className="space-y-6 max-w-5xl mx-auto px-1">
      
      <div className="flex items-center justify-between border-b border-[var(--color-border-glass-subtle)] pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-wide uppercase text-white">Appointments Matrix</h2>
          <p className="text-xs text-white/40 font-medium mt-1">
            {appointments.length} active logs assigned
          </p>
        </div>
        <button onClick={fetchAppointments} className="text-[11px] px-3 py-1.5 bg-white/5 border border-[var(--color-border-glass-subtle)] rounded-xl text-white/80 font-bold tracking-wide hover:bg-white/10 transition duration-200">
          ↻ Refresh
        </button>
      </div>

      
      {appointments.length > 0 && <div className="flex flex-wrap gap-2">
          {Object.entries(counts).map(([s, count]) => <span key={s} className={`text-[10px] px-3 py-1 rounded-lg font-bold uppercase tracking-wider ${statusColor[s] || 'bg-white/5 text-white'}`}>
              {statusIcon[s] || '•'} {statusLabel[s] || s} ({count})
            </span>)}
        </div>}

      
      {msg.text && <div className={`p-4 rounded-xl text-xs font-bold tracking-wide border shadow-[var(--shadow-glass-depth)] transition-all ${msg.type === 'error' ? 'bg-[var(--color-glass-projects)] text-white border-white/20' : 'bg-white/10 backdrop-blur-md text-white border-[var(--color-border-glass-light)]'}`}>
          {msg.text}
        </div>}

      
      {appointments.length === 0 ? <div className="bg-[var(--color-glass-sidebar)] rounded-2xl p-16 text-center border border-[var(--color-border-glass-subtle)] shadow-[var(--shadow-glass-depth)]">
          <div className="text-3xl mb-3 opacity-60">📅</div>
          <p className="text-white/60 text-xs uppercase tracking-widest font-black">Matrix Empty</p>
          <p className="text-white/30 text-xs mt-1 font-medium">No new schedules loaded into your panel at this timestamp.</p>
        </div> : <div className="space-y-4">
          {appointments.map(a => {
        const s = (a.status || '').toLowerCase().trim();
        const cardStyle = s === 'rescheduled' ? 'bg-[var(--color-glass-slider)] border-[var(--color-border-glass-light)]/40 shadow-lg' : s === 'confirmed' ? 'bg-[var(--color-glass-leads)] border-[var(--color-border-glass-light)]/30' : s === 'cancelled' || s === 'rejected_by_designer' ? 'bg-black/10 border-white/5 opacity-50' : s === 'completed' ? 'bg-white/5 border-white/5 opacity-40' : 'bg-[var(--color-glass-sidebar)] border-[var(--color-border-glass-subtle)]';
        return <div key={a._id} className={`rounded-2xl p-5 border shadow-[var(--shadow-glass-depth)] transition-all duration-200 hover:scale-[1.005] ${cardStyle}`}>
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  
                  
                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="flex items-center gap-3">
                      {a.customer?.avatar ? <img src={a.customer.avatar} alt="" className="w-10 h-10 rounded-full object-cover border border-white/10" /> : <div className="w-10 h-10 rounded-full bg-white/10 border border-white/10 flex items-center justify-center text-sm font-extrabold text-white uppercase shadow-inner">
                          {(a.customer?.name || '?')[0].toUpperCase()}
                        </div>}
                      <div className="min-w-0">
                        <p className="font-bold text-white text-sm tracking-wide truncate">
                          {a.customer?.name || 'Unknown Customer'}
                        </p>
                        <p className="text-xs text-white/40 truncate font-medium">{a.customer?.email || 'no-email@identity.log'}</p>
                      </div>
                    </div>

                    
                    <div className="flex flex-wrap gap-3 pt-1">
                      <span className="text-[11px] text-white/70 bg-black/20 px-2.5 py-1 rounded-lg border border-white/5 font-medium flex items-center gap-1.5">
                        📅 {a.date ? new Date(a.date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  }) : '—'}
                      </span>
                      {a.time && <span className="text-[11px] text-white/70 bg-black/20 px-2.5 py-1 rounded-lg border border-white/5 font-medium flex items-center gap-1.5">
                          ⏰ {a.time}
                        </span>}
                    </div>

                    {a.note && <p className="text-xs text-white/60 italic bg-black/10 px-3 py-2 rounded-xl border border-white/5 max-w-xl font-medium">
                        "{a.note}"
                      </p>}
                  </div>

                  
                  <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                    <span className={`text-[10px] px-3 py-1 rounded-lg font-bold uppercase tracking-wider align-middle self-start sm:self-auto ${statusColor[s] || 'bg-white/5 text-white'}`}>
                      {statusIcon[s] || '•'} {statusLabel[s] || a.status}
                    </span>
                    <div className="w-full sm:w-auto flex justify-end">
                      {renderActionButtons(a)}
                    </div>
                  </div>

                </div>
              </div>;
      })}
        </div>}
    </div>;
}
