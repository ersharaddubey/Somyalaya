import { useState, useEffect } from "react";
import { useSocket } from "../../hooks/useSocket";
const EVENTS = {
  customer: ["quotation:new"],
  designer: ["quotation:approved", "quotation:rejected", "request:assigned"],
  admin: []
};
export default function NotificationToast({
  role = "customer"
}) {
  const [toasts, setToasts] = useState([]);
  const {
    on,
    off
  } = useSocket();
  const addToast = (msg, type = "info") => {
    const id = Date.now();
    setToasts(prev => [...prev, {
      id,
      msg,
      type
    }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 5000);
  };
  useEffect(() => {
    const events = EVENTS[role] || [];
    events.forEach(event => {
      on(event, data => {
        const type = event.includes("approved") || event.includes("new") || event.includes("assigned") ? "success" : "error";
        addToast(data.message, type);
      });
    });
    return () => events.forEach(event => off(event));
  }, [role]);
  if (toasts.length === 0) return null;
  return <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map(t => <div key={t.id} className={`px-4 py-3 rounded-2xl shadow-lg text-sm font-medium flex items-start gap-3 animate-fade-in ${t.type === "success" ? "bg-green-600 text-white" : t.type === "error" ? "bg-red-600 text-white" : "bg-obsidianplum text-white"}`}>
          <span>{t.type === "success" ? "✅" : t.type === "error" ? "❌" : "🔔"}</span>
          <span>{t.msg}</span>
          <button onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))} className="ml-auto opacity-70 hover:opacity-100 text-lg leading-none">
            ×
          </button>
        </div>)}
    </div>;
}
