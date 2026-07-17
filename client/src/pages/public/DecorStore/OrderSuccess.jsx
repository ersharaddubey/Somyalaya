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
      <div className="min-h-screen flex items-center justify-center bg-babyblossom pt-20">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-obsidianplum"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-babyblossom pt-28 pb-20 px-6 md:px-12 flex items-center justify-center">
      <div className="max-w-md w-full text-center bg-onionwhite rounded-3xl p-10">
        <p className="text-6xl mb-4">🎉</p>
        <h1 className="text-xl font-black uppercase tracking-tight text-obsidianplum mb-2">Order Placed!</h1>
        {order ? (
          <>
            <p className="text-greycarmine text-sm mb-1">Order Number</p>
            <p className="text-obsidianplum font-black text-lg mb-4">#{order.orderNumber}</p>
            <p className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 ${order.paymentStatus === 'paid' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
              Payment {order.paymentStatus}
            </p>
            <div className="text-left bg-babyblossom rounded-xl p-4 mb-6 space-y-1">
              {order.items?.map(item => (
                <div key={item.product} className="flex justify-between text-xs text-obsidianplum">
                  <span>
                    {item.name}{item.size ? ` (${item.size})` : ''} × {item.quantity}
                    {item.additionalOptions?.length > 0 && (
                      <span className="block text-[10px] text-obsidianplum/50">+ {item.additionalOptions.join(', ')}</span>
                    )}
                  </span>
                  <span className="font-bold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
              <div className="border-t border-obsidianplum/10 pt-2 mt-2 flex justify-between text-sm font-black text-obsidianplum">
                <span>Total</span>
                <span>₹{order.totalAmount?.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </>
        ) : (
          <p className="text-greycarmine text-sm mb-6">Aapka order successfully place ho gaya hai.</p>
        )}
        <Link to="/decor-store" className="inline-block bg-obsidianplum text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-obsidianplum/90 transition-all">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;