import React, { useState, useEffect } from 'react';
import { getMyOrdersApi } from '../../../api/orderApi';

const statusColor = {
  placed: '  border ',
  confirmed: '  border ',
  shipped: '  border ',
  delivered: '  border ',
  cancelled: '  border '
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
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 mb-4"></div>
        <p className="text-xs font-bold tracking-widest uppercase">Loading Orders...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent p-6 md:p-10">
      <div className="mb-8">
        <div className="text-[10px] mb-1 font-black uppercase tracking-[0.3em]">Decor Store</div>
        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight">My Orders</h1>
        <p className="text-sm mt-1">Aapke Decor Store orders yahan track karein.</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-24 border bg-card backdrop-blur-md shadow-[var(--)] rounded-3xl">
          <p className="text-5xl mb-4 opacity-70">🛍️</p>
          <p className="font-bold uppercase tracking-wider text-xs">Koi order nahi mila.</p>
        </div>
      ) : (
        <div className="space-y-4 max-w-5xl">
          {orders.map(order => (
            <div key={order._id} className="bg-card backdrop-blur-md border rounded-2xl p-6 shadow-[var(--)]">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                <div>
                  <p className="font-black tracking-tight text-lg">#{order.orderNumber}</p>
                  <p className="text-xs mt-1">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${statusColor[order.orderStatus] || 'bg-card  border '}`}>
                    {order.orderStatus}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${order.paymentStatus === 'paid' ? '  border ' : '  border '}`}>
                    {order.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="border rounded-xl p-4 space-y-2">
                {order.items?.map((item, i) => (
                  <div key={i} className="flex justify-between text-xs">
                    <span className="">{item.name} × {item.quantity}</span>
                    <span className="font-bold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
                <div className="border-t pt-2 mt-2 flex justify-between text-sm font-black">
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
