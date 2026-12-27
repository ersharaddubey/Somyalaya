import { onCLS, onINP, onLCP } from 'web-vitals';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5001';
let errorsSent = 0;

const send = data => fetch(`${API}/api/metrics`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ ...data, path: window.location.pathname }),
  keepalive: true
}).catch(() => {});

export function startMonitoring() {
  if (!import.meta.env.PROD) return;
  [onCLS, onINP, onLCP].forEach(on => on(m => send({ type: 'vital', name: m.name, value: m.value })));
  const report = message => { if (errorsSent++ < 5) send({ type: 'error', name: String(message).slice(0, 200) }); };
  window.addEventListener('error', e => report(e.message));
  window.addEventListener('unhandledrejection', e => report(e.reason?.message || e.reason));
}
