import React, { useEffect, useState } from 'react';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const statusColor = {
  pending: '  border ',
  assigned: '  border ',
  confirmed: '  border ',
  cancelled: '  border ',
  rejected_by_designer: '  border ',
  completed: 'bg-surface  border ',
  rescheduled: '  border '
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
    const BtnConfirm = <button key="confirm" onClick={() => handleStatus(appointment._id, 'confirmed')} disabled={isUpdating} className="text-[11px] px-3 py-1.5 bg-surface rounded-xl font-bold border bg-surface shadow-md transition-all duration-200 disabled:opacity-40">
        {isUpdating ? '...' : '✓ Confirm'}
      </button>;
    const BtnCancel = <button key="cancel" onClick={() => handleStatus(appointment._id, 'rejected_by_designer')} disabled={isUpdating} className="text-[11px] px-3 py-1.5 bg-surface rounded-xl font-bold border shadow-sm transition-all duration-200 disabled:opacity-40">
        {isUpdating ? '...' : '✕ Reject'}
      </button>;
    const BtnDone = <button key="done" onClick={() => handleStatus(appointment._id, 'completed')} disabled={isUpdating} className="text-[11px] px-4 py-1.5 bg-surface rounded-xl font-bold border bg-surface shadow-md transition-all duration-200 disabled:opacity-40">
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
          <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md border">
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
        <div className="animate-spin rounded-full h-10 w-10 border-2" />
        <span className="text-xs uppercase tracking-widest font-black">Loading...</span>
      </div>
    </div>;
  const counts = appointments.reduce((acc, a) => {
    const s = (a.status || 'unknown').toLowerCase();
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});
  return <div className="space-y-6 max-w-5xl mx-auto px-1">
      
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-wide uppercase">Appointments Matrix</h2>
          <p className="text-xs font-medium mt-1">
            {appointments.length} active logs assigned
          </p>
        </div>
        <button onClick={fetchAppointments} className="text-[11px] px-3 py-1.5 bg-surface border rounded-xl font-bold tracking-wide bg-surface transition duration-200">
          ↻ Refresh
        </button>
      </div>

      
      {appointments.length > 0 && <div className="flex flex-wrap gap-2">
          {Object.entries(counts).map(([s, count]) => <span key={s} className={`text-[10px] px-3 py-1 rounded-lg font-bold uppercase tracking-wider ${statusColor[s] || 'bg-surface '}`}>
              {statusIcon[s] || '•'} {statusLabel[s] || s} ({count})
            </span>)}
        </div>}

      
      {msg.text && <div className={`p-4 rounded-xl text-xs font-bold tracking-wide border shadow-md transition-all ${msg.type === 'error' ? '  ' : 'bg-surface   '}`}>
          {msg.text}
        </div>}

      
      {appointments.length === 0 ? <div className="rounded-2xl p-16 text-center border shadow-md">
          <div className="text-3xl mb-3 opacity-60">📅</div>
          <p className="text-xs uppercase tracking-widest font-black">Matrix Empty</p>
          <p className="text-xs mt-1 font-medium">No new schedules loaded into your panel at this timestamp.</p>
        </div> : <div className="space-y-4">
          {appointments.map(a => {
        const s = (a.status || '').toLowerCase().trim();
        const cardStyle = s === 'rescheduled' ? '  shadow-lg' : s === 'confirmed' ? ' ' : s === 'cancelled' || s === 'rejected_by_designer' ? '  opacity-50' : s === 'completed' ? 'bg-surface  opacity-40' : ' ';
        return <div key={a._id} className={`rounded-2xl p-5 border shadow-md transition-all duration-200 hover:scale-[1.005] ${cardStyle}`}>
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  
                  
                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="flex items-center gap-3">
                      {a.customer?.avatar ? <img loading="lazy" decoding="async" src={a.customer.avatar} alt="" className="w-10 h-10 rounded-full object-cover border" /> : <div className="w-10 h-10 rounded-full bg-surface border flex items-center justify-center text-sm font-extrabold uppercase shadow-inner">
                          {(a.customer?.name || '?')[0].toUpperCase()}
                        </div>}
                      <div className="min-w-0">
                        <p className="font-bold text-sm tracking-wide truncate">
                          {a.customer?.name || 'Unknown Customer'}
                        </p>
                        <p className="text-xs truncate font-medium">{a.customer?.email || 'no-email@identity.log'}</p>
                      </div>
                    </div>

                    
                    <div className="flex flex-wrap gap-3 pt-1">
                      <span className="text-[11px] px-2.5 py-1 rounded-lg border font-medium flex items-center gap-1.5">
                        📅 {a.date ? new Date(a.date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  }) : '—'}
                      </span>
                      {a.time && <span className="text-[11px] px-2.5 py-1 rounded-lg border font-medium flex items-center gap-1.5">
                          ⏰ {a.time}
                        </span>}
                    </div>

                    {a.note && <p className="text-xs italic px-3 py-2 rounded-xl border max-w-xl font-medium">
                        "{a.note}"
                      </p>}
                  </div>

                  
                  <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0">
                    <span className={`text-[10px] px-3 py-1 rounded-lg font-bold uppercase tracking-wider align-middle self-start sm:self-auto ${statusColor[s] || 'bg-surface '}`}>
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
