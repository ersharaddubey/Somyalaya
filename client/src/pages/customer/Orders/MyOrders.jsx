import React, { useState, useEffect } from 'react';
import { getMyOrdersApi } from '../../../api/orderApi';

const statusColor = {
  placed: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
  confirmed: 'bg-blue-500/10 text-blue-400 border border-blue-500/30',
  shipped: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30',
  delivered: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
  cancelled: 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyOrdersApi()
      .then(({ data }) => setOrders(data.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-transparent">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white/40 mb-4"></div>
        <p className="text-white/60 text-xs font-bold tracking-widest uppercase">Loading Orders...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-white p-6 md:p-10">
      <div className="mb-8">
        <div className="text-[10px] text-white/50 mb-1 font-black uppercase tracking-[0.3em]">Decor Store</div>
        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white">My Orders</h1>
        <p className="text-white/70 text-sm mt-1">Aapke Decor Store orders yahan track karein.</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-24 border border-[var(--color-border-glass-subtle)] bg-white/5 backdrop-blur-md shadow-[var(--shadow-glass-depth)] rounded-3xl">
          <p className="text-5xl mb-4 opacity-70">🛍️</p>
          <p className="text-white/80 font-bold uppercase tracking-wider text-xs">Koi order nahi mila.</p>
        </div>
      ) : (
        <div className="space-y-4 max-w-5xl">
          {orders.map(order => (
            <div key={order._id} className="bg-white/5 backdrop-blur-md border border-[var(--color-border-glass-subtle)] rounded-2xl p-6 shadow-[var(--shadow-glass-depth)]">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                <div>
                  <p className="font-black tracking-tight text-lg text-white">#{order.orderNumber}</p>
                  <p className="text-white/50 text-xs mt-1">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${statusColor[order.orderStatus] || 'bg-white/10 text-white/70 border border-white/20'}`}>
                    {order.orderStatus}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${order.paymentStatus === 'paid' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'}`}>
                    {order.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="bg-black/10 border border-[var(--color-border-glass-subtle)] rounded-xl p-4 space-y-2">
                {order.items?.map((item, i) => (
                  <div key={i} className="flex justify-between text-xs">
                    <span className="text-white/80">{item.name} × {item.quantity}</span>
                    <span className="text-white font-bold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
                <div className="border-t border-[var(--color-border-glass-subtle)] pt-2 mt-2 flex justify-between text-sm font-black text-white">
                  <span>Total</span>
                  <span>₹{order.totalAmount?.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
