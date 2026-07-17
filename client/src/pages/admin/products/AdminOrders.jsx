import React, { useState, useEffect } from 'react';
import { getAdminOrdersApi, updateOrderStatusApi } from '../../../api/orderApi';

const STATUS_OPTIONS = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];

// 🎨 Dark-theme friendly badge colors (solid-ish bg + light text, works on dark cards)
const statusColor = {
  placed: 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/20',
  confirmed: 'bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/20',
  shipped: 'bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/20',
  delivered: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/20',
  cancelled: 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/20'
};

const statusDot = {
  placed: 'bg-amber-400',
  confirmed: 'bg-blue-400',
  shipped: 'bg-indigo-400',
  delivered: 'bg-emerald-400',
  cancelled: 'bg-rose-400'
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await getAdminOrdersApi(filter !== 'ALL' ? { status: filter } : {});
      setOrders(data.data || []);
    } catch (err) {
      console.error('Fetch orders error:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleStatusChange = async (id, orderStatus) => {
    try {
      await updateOrderStatusApi(id, orderStatus);
      fetchOrders();
    } catch (err) {
      console.error('Status update error:', err);
    }
  };

  return (
    <div className="min-h-screen bg-babyblossom p-6 md:p-10 text-white">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <p className="text-[10px] text-greycarmine font-black uppercase tracking-[0.3em] mb-1">Decor Store</p>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-white">Orders ({orders.length})</h1>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['ALL', ...STATUS_OPTIONS].map(s => (
            <button
              key={s}
              role="button"
              onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                filter === s
                  ? 'bg-white text-black shadow-md'
                  : 'bg-white/[0.04] text-white/50 border border-white/5 hover:bg-white/[0.08] hover:text-white/80'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-white"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-24 border border-white/5 bg-white/[0.02] rounded-3xl backdrop-blur-md shadow-inner">
          <p className="text-5xl mb-4 opacity-70">🛍️</p>
          <p className="text-white/70 font-bold uppercase tracking-wider text-xs">Koi order nahi mila.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map(order => (
            <div
              key={order._id}
              className="bg-white/[0.03] border border-white/5 rounded-2xl p-6 shadow-xl hover:border-white/10 transition-all"
            >
              {/* HEADER ROW */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-5 pb-5 border-b border-white/5">
                <div>
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <span className={`w-2 h-2 rounded-full ${statusDot[order.orderStatus]}`} />
                    <p className="font-black text-white text-lg tracking-tight">#{order.orderNumber}</p>
                  </div>
                  <p className="text-white/50 text-xs font-medium">
                    {order.customer?.name} <span className="text-white/20 mx-1">·</span> {order.customer?.email} <span className="text-white/20 mx-1">·</span> {order.customer?.phone}
                  </p>
                  <p className="text-white/30 text-[11px] font-bold uppercase tracking-wider mt-1.5">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      order.paymentStatus === 'paid'
                        ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/20'
                        : 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/20'
                    }`}
                  >
                    {order.paymentStatus}
                  </span>
                  <select
                    value={order.orderStatus}
                    onChange={e => handleStatusChange(order._id, e.target.value)}
                    className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider outline-none cursor-pointer appearance-none pr-6 bg-no-repeat bg-right ${statusColor[order.orderStatus]}`}
                    style={{
                      backgroundImage:
                        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='white'%3E%3Cpath fill-rule='evenodd' d='M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z' clip-rule='evenodd'/%3E%3C/svg%3E\")",
                      backgroundPosition: 'right 6px center',
                      backgroundSize: '14px'
                    }}
                  >
                    {STATUS_OPTIONS.map(s => (
                      <option key={s} value={s} className="bg-[#121212] text-white">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* SHIPPING ADDRESS */}
              <div className="bg-white/[0.02] rounded-xl p-4 mb-4 border border-white/5">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1.5">Shipping Address</p>
                <p className="text-xs text-white/70 leading-relaxed">
                  {order.shippingAddress?.fullName}, {order.shippingAddress?.addressLine}, {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
                </p>
              </div>

              {/* ITEMS */}
              <div className="bg-white/[0.02] rounded-xl border border-white/5 overflow-hidden">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/40 px-4 pt-3.5 pb-1">
                  Items ({order.items?.length || 0})
                </p>
                <div className="px-4 pb-3.5 space-y-2 mt-1.5">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex justify-between items-center text-xs">
                      <span className="text-white/70">
                        {item.name} <span className="text-white/30">× {item.quantity}</span>
                      </span>
                      <span className="font-bold text-white/90">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-white/5 px-4 py-3.5 flex justify-between items-center bg-white/[0.015]">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/50">Total</span>
                  <span className="text-base font-black text-white">₹{order.totalAmount?.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}