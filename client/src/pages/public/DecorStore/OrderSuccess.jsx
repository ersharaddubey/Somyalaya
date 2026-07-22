import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getMyOrderByIdApi } from '../../../api/orderApi';

const OrderSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    getMyOrderByIdApi(orderId)
      .then(({ data }) => setOrder(data.data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-20 px-6 md:px-12 flex items-center justify-center">
      <div className="max-w-md w-full text-center bg-card rounded-3xl p-10">
        <p className="text-6xl mb-4">🎉</p>
        <h1 className="text-xl font-black uppercase tracking-tight mb-2">Order Placed!</h1>
        {order ? (
          <>
            <p className="text-sm mb-1">Order Number</p>
            <p className="font-black text-lg mb-4">#{order.orderNumber}</p>
            <p className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 ${order.paymentStatus === 'paid' ? ' ' : ' '}`}>
              Payment {order.paymentStatus}
            </p>
            <div className="text-left rounded-xl p-4 mb-6 space-y-1">
              {order.items?.map(item => (
                <div key={item.product} className="flex justify-between text-xs">
                  <span>
                    {item.name}{item.size ? ` (${item.size})` : ''} × {item.quantity}
                    {item.additionalOptions?.length > 0 && (
                      <span className="block text-[10px]">+ {item.additionalOptions.join(', ')}</span>
                    )}
                  </span>
                  <span className="font-bold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
              <div className="border-t pt-2 mt-2 flex justify-between text-sm font-black">
                <span>Total</span>
                <span>₹{order.totalAmount?.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm mb-6">Aapka order successfully place ho gaya hai.</p>
        )}
        <Link to="/decor-store" className="inline-block px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;