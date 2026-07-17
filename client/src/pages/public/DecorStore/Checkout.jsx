import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchCart } from '../../../redux/cartSlice';
import { placeOrderApi, createRazorpayOrderApi, verifyRazorpayPaymentApi } from '../../../api/orderApi';

const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID;

const loadRazorpayScript = () =>
  new Promise(resolve => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const emptyAddress = { fullName: '', phone: '', addressLine: '', city: '', state: '', pincode: '' };

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { token, user } = useSelector(s => s.auth);
  const { items } = useSelector(s => s.cart);

  const [address, setAddress] = useState({ ...emptyAddress, fullName: user?.name || '', phone: user?.phone || '' });
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || user?.role !== 'customer') {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if (items.length === 0) {
      dispatch(fetchCart()).unwrap().then(res => {
        if (!res.items || res.items.length === 0) {
          navigate('/decor-store');
        }
      });
    }
    loadRazorpayScript();
  }, [dispatch, token, user, navigate, items.length, location.pathname]);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const handleChange = e => setAddress(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handlePlaceOrder = async () => {
    setError('');
    const required = ['fullName', 'phone', 'addressLine', 'city', 'state', 'pincode'];
    if (required.some(field => !address[field]?.trim())) {
      setError('Please fill in the complete shipping address.');
      return;
    }
    setPlacing(true);
    try {
      const { data: orderRes } = await placeOrderApi(address);
      const order = orderRes.data;

      const scriptReady = await loadRazorpayScript();
      if (!scriptReady || !window.Razorpay) {
        throw new Error('Failed to load Razorpay SDK.');
      }

      const { data: rzpRes } = await createRazorpayOrderApi(order._id);

      const options = {
        key: RAZORPAY_KEY_ID,
        amount: rzpRes.amount,
        currency: rzpRes.currency,
        name: 'Somyalaya Decor Store',
        description: `Order #${rzpRes.orderNumber}`,
        order_id: rzpRes.orderId,
        handler: async response => {
          try {
            await verifyRazorpayPaymentApi(order._id, response);
            navigate(`/decor-store/order-success?orderId=${order._id}`);
          } catch (err) {
            setError(err.response?.data?.message || 'Payment verification failed');
          } finally {
            setPlacing(false);
          }
        },
        modal: { ondismiss: () => setPlacing(false) },
        prefill: { name: address.fullName, contact: address.phone, email: user?.email || '' },
        theme: { color: '#152530' }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error ordering product');
      setPlacing(false);
    }
  };

  const inputStyle = "w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white placeholder-white/40 text-sm outline-none focus:border-white/30 transition-all";

  return (
    <div className="min-h-screen bg-[#0d151c] text-white pt-28 pb-20 px-6 md:px-12">
      <div className="max-w-[900px] mx-auto">
        <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-white mb-8">Checkout</h1>
        {error && <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold px-5 py-3 rounded-xl">{error}</div>}
        
        <div className="grid md:grid-cols-[1.5fr_1fr] gap-8">
          <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6">
            <h2 className="text-sm font-black uppercase tracking-widest text-white/70 mb-5">Shipping Address</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <input name="fullName" value={address.fullName} onChange={handleChange} placeholder="Full Name" className={`${inputStyle} sm:col-span-2`} />
              <input name="phone" value={address.phone} onChange={handleChange} placeholder="Phone Number" className={`${inputStyle} sm:col-span-2`} />
              <input name="addressLine" value={address.addressLine} onChange={handleChange} placeholder="Address Line" className={`${inputStyle} sm:col-span-2`} />
              <input name="city" value={address.city} onChange={handleChange} placeholder="City" className={inputStyle} />
              <input name="state" value={address.state} onChange={handleChange} placeholder="State" className={inputStyle} />
              <input name="pincode" value={address.pincode} onChange={handleChange} placeholder="Pincode" className={`${inputStyle} sm:col-span-2`} />
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6 h-fit">
            <h2 className="text-sm font-black uppercase tracking-widest text-white/70 mb-5">Order Summary</h2>
            <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
              {items.map(item => (
                <div key={item.product} className="flex justify-between text-xs text-white/80">
                  <span className="truncate pr-2">
                    {item.name}{item.size ? ` (${item.size})` : ''} × {item.quantity}
                    {item.additionalOptions?.length > 0 && (
                      <span className="block text-[10px] text-white/40">+ {item.additionalOptions.join(', ')}</span>
                    )}
                  </span>
                  <span className="font-bold shrink-0">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 pt-4 flex justify-between items-center mb-6">
              <span className="text-white/50 text-xs uppercase font-bold tracking-widest">Total</span>
              <span className="text-xl font-black text-white">₹{total.toLocaleString('en-IN')}</span>
            </div>
            <button disabled={placing || items.length === 0} onClick={handlePlaceOrder} className="w-full bg-white text-[#152530] px-6 py-3.5 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-white/90 transition-all shadow-md">
              {placing ? 'Processing...' : '💳 Pay & Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;