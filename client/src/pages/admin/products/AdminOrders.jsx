import React, { useState, useEffect } from 'react';
import { getAdminOrdersApi, updateOrderStatusApi } from '../../../api/orderApi';

const STATUS_OPTIONS = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const statusColor = {
  placed: '  ring-1 ',
  confirmed: '  ring-1 ',
  shipped: '  ring-1 ',
  delivered: '  ring-1 ',
  cancelled: '  ring-1 '
};

const statusDot = {
  placed: '',
  confirmed: '',
  shipped: '',
  delivered: '',
  cancelled: ''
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
    <div className="min-h-screen p-6 md:p-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-1">Decor Store</p>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Orders ({orders.length})</h1>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['ALL', ...STATUS_OPTIONS].map(s => (
            <button
              key={s}
              role="button"
              onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                filter === s
                  ? 'bg-card  shadow-md'
                  : 'bg-card/[0.04]  border  bg-card/[0.08] '
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-24 border bg-card/[0.02] rounded-3xl backdrop-blur-md shadow-inner">
          <p className="text-5xl mb-4 opacity-70">🛍️</p>
          <p className="font-bold uppercase tracking-wider text-xs">Koi order nahi mila.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map(order => (
            <div
              key={order._id}
              className="bg-card/[0.03] border rounded-2xl p-6 shadow-xl transition-all"
            >
              {/* HEADER ROW */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-5 pb-5 border-b">
                <div>
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <span className={`w-2 h-2 rounded-full ${statusDot[order.orderStatus]}`} />
                    <p className="font-black text-lg tracking-tight">#{order.orderNumber}</p>
                  </div>
                  <p className="text-xs font-medium">
                    {order.customer?.name} <span className="mx-1">·</span> {order.customer?.email} <span className="mx-1">·</span> {order.customer?.phone}
                  </p>
                  <p className="text-[11px] font-bold uppercase tracking-wider mt-1.5">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      order.paymentStatus === 'paid'
                        ? '  ring-1 '
                        : '  ring-1 '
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
                      <option key={s} value={s} className="">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* SHIPPING ADDRESS */}
              <div className="bg-card/[0.02] rounded-xl p-4 mb-4 border">
                <p className="text-[10px] font-black uppercase tracking-widest mb-1.5">Shipping Address</p>
                <p className="text-xs leading-relaxed">
                  {order.shippingAddress?.fullName}, {order.shippingAddress?.addressLine}, {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
                </p>
              </div>

              {/* ITEMS */}
              <div className="bg-card/[0.02] rounded-xl border overflow-hidden">
                <p className="text-[10px] font-black uppercase tracking-widest px-4 pt-3.5 pb-1">
                  Items ({order.items?.length || 0})
                </p>
                <div className="px-4 pb-3.5 space-y-2 mt-1.5">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex justify-between items-center text-xs">
                      <span className="">
                        {item.name} <span className="">× {item.quantity}</span>
                      </span>
                      <span className="font-bold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t px-4 py-3.5 flex justify-between items-center bg-card/[0.015]">
                  <span className="text-[10px] font-black uppercase tracking-widest">Total</span>
                  <span className="text-base font-black">₹{order.totalAmount?.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}