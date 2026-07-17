import React, { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, updateCartItemQty, removeItemFromCart } from '../../../redux/cartSlice';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const getImageUrl = imgPath => {
  if (!imgPath) return '';
  if (imgPath.startsWith('http')) return imgPath;
  return `${BASE_URL}${imgPath.startsWith('/') ? imgPath : `/${imgPath}`}`;
};

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user } = useSelector(s => s.auth);
  const { items, loading } = useSelector(s => s.cart);

  useEffect(() => {
    if (!token || user?.role !== 'customer') {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    dispatch(fetchCart());
  }, [dispatch, token, user, navigate, location.pathname]);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (loading && items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d151c] pt-20">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d151c] text-white pt-28 pb-20 px-6 md:px-12">
      <div className="max-w-[900px] mx-auto">
        <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-white mb-8">Your Cart</h1>

        {items.length === 0 ? (
          <div className="text-center py-24 border border-white/10 bg-white/5 backdrop-blur-md rounded-3xl">
            <p className="text-5xl mb-4 opacity-70">🛒</p>
            <p className="text-white font-bold uppercase tracking-wider text-xs mb-4">Your cart is empty.</p>
            <Link to="/decor-store" className="text-white/80 font-black text-xs uppercase tracking-widest hover:underline">
              Continue Shopping →
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-8">
              {items.map(item => (
                <div key={item.product} className="flex items-center gap-4 bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-white/10 shrink-0 border border-white/10">
                    {item.image ? (
                      <img src={getImageUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🖼️</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-white truncate">{item.name}</h3>
                    {item.size && (
                      <p className="text-white/50 text-[10px] font-bold uppercase tracking-wider mt-0.5">Size: {item.size}</p>
                    )}
                    {item.additionalOptions?.length > 0 && (
                      <p className="text-white/50 text-[10px] font-bold uppercase tracking-wider">+ {item.additionalOptions.join(', ')}</p>
                    )}
                    <p className="text-white/80 font-black text-sm mt-1">₹{item.price?.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="flex items-center border border-white/20 rounded-xl overflow-hidden shrink-0 bg-black/20">
                    <button
                      role="button"
                      onClick={() => dispatch(updateCartItemQty({ productId: item.product, quantity: item.quantity - 1 }))}
                      className="px-3 py-1.5 text-white font-bold hover:bg-white/10"
                    >
                      -
                    </button>
                    <span className="px-3 font-bold text-white text-sm">{item.quantity}</span>
                    <button
                      role="button"
                      onClick={() => dispatch(updateCartItemQty({ productId: item.product, quantity: item.quantity + 1 }))}
                      className="px-3 py-1.5 text-white font-bold hover:bg-white/10"
                    >
                      +
                    </button>
                  </div>
                  <button
                    role="button"
                    onClick={() => dispatch(removeItemFromCart(item.product))}
                    className="text-red-400 hover:text-red-500 text-xs font-black uppercase tracking-widest shrink-0 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-white/50 text-xs uppercase font-bold tracking-widest">Total Amount</p>
                <p className="text-2xl font-black text-white">₹{total.toLocaleString('en-IN')}</p>
              </div>
              <button
                role="button"
                onClick={() => navigate('/decor-store/checkout')}
                className="w-full sm:w-auto bg-white text-[#152530] px-8 py-3.5 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-white/90 transition-all shadow-lg"
              >
                Proceed to Checkout →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CartPage;