import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, X, ShoppingBag, User, LogOut } from 'lucide-react';
import { fetchCart } from '../../redux/cartSlice';
import { logout } from '../../redux/authSlice'; // 'logout' is the actual exported action from authSlice

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Destructuring dynamic authentication states from Redux
  const { token, user } = useSelector(s => s.auth);
  const { items: cartItems } = useSelector(s => s.cart);
  const cartCount = cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  useEffect(() => {
    if (token && user?.role === 'customer') {
      dispatch(fetchCart());
    }
  }, [token, user, dispatch]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  // FIXED LOGOUT HANDLER
  // Earlier this was dispatching a raw plain object: { type: 'auth/logoutUser' }
  // which didn't match any reducer case (the real reducer action type is 'auth/logout'),
  // so state.auth never updated even though localStorage was cleared.
  // Fix: dispatch the actual `logout` action creator imported from authSlice.
  // Note: the `logout` reducer in authSlice already clears 'user' and 'token'
  // from localStorage itself, so we don't need to do it again here.
  const handleLogoutClick = () => {
    dispatch(logout());
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Network', path: '/Network' },
    { name: 'Collection', path: '/all-materials' },
    { name: 'Designers', path: '/designers' },
    { name: 'Discover', path: '/Discover' },
    { name: 'Decor Store', path: '/decor-store' },
    { name: 'Contact', path: '/contact' }
  ];

  const isActive = linkPath => {
    if (linkPath.includes('?')) {
      return `${location.pathname}${location.search}` === linkPath;
    }
    return location.pathname === linkPath;
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'designer') return '/designer/dashboard';
    return '/customer/dashboard';
  };

  return (
    <>
      {/* Dark Glassmorphic Navbar Container */}
      <nav className={`fixed top-0 left-0 w-full h-20 z-[100] transition-all duration-500 ${scrolled ? 'bg-[#0d151c]/80 backdrop-blur-xl border-b border-white/10 shadow-xl' : 'bg-transparent'}`}>
        <div className="max-w-[1440px] mx-auto h-full px-6 md:px-12 flex justify-between items-center">

          {/* Somyalaya Logo */}
          <Link to="/" className="flex items-center gap-1 group z-50">
            <img
              src="/logo.png"
              alt="Somyalaya"
              className="h-24 w-auto group-hover:opacity-80 transition-opacity mt-4"
            />
            <span className="h-2 w-2 rounded-full bg-creamypeach mt-2 animate-pulse"></span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-6 lg:space-x-8">
            {navLinks.map(link => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-[11px] font-black uppercase tracking-[0.2em] transition-all relative group ${isActive(link.path) ? 'text-creamypeach' : 'text-white/70 hover:text-white'}`}
              >
                {link.name}
                <span className={`absolute -bottom-1 left-0 h-0.5 bg-creamypeach transition-all duration-300 ${isActive(link.path) ? 'w-full' : 'w-0 group-hover:w-full'}`} />
              </Link>
            ))}
          </div>

          {/* Desktop User Panel & Cart Trigger actions */}
          <div className="hidden md:flex items-center gap-4">
            <Link to="/decor-store/cart" role="button" className="relative text-white/80 hover:text-creamypeach transition-colors p-2 mr-1" aria-label="Cart">
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-white text-[#152530] text-[9px] font-black rounded-full h-4 w-4 flex items-center justify-center shadow-md">
                  {cartCount}
                </span>
              )}
            </Link>

            {token && user ? (
              <div className="flex items-center gap-2">
                {/* User Dashboard Profile Button */}
                <Link to={getDashboardPath()}>
                  <button role="button" className="flex items-center gap-2 bg-white/10 border border-white/20 text-white px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-white hover:text-[#152530] transition-all shadow-md active:scale-95">
                    <User size={13} /> {user.name?.split(' ')[0] || 'Account'}
                  </button>
                </Link>
                {/* Logout Button */}
                <button
                  role="button"
                  onClick={handleLogoutClick}
                  className="bg-red-500/20 hover:bg-red-500 text-red-200 hover:text-white p-2.5 rounded-xl border border-red-500/30 transition-all active:scale-95 shadow-md"
                  title="Logout"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <Link to="/login" state={{ from: location.pathname }}>
                <button role="button" className="bg-white text-[#152530] px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-white/90 transition-all shadow-md active:scale-95">
                  Login
                </button>
              </Link>
            )}
          </div>

          {/* Mobile Hamburg Drawer Button */}
          <button role="button" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden text-white hover:text-creamypeach transition-colors p-2 z-50" aria-label="Toggle Menu">
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Slide Navigation Overlay */}
      <div className={`md:hidden fixed inset-0 z-[90] pt-24 px-6 pb-8 overflow-y-auto transition-transform duration-500 ease-in-out backdrop-blur-2xl bg-[#0d151c]/95 border-l border-white/10 shadow-2xl ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full justify-between">

          {/* Menu Drawer Link Stack */}
          <div className="space-y-1">
            {navLinks.map(link => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`block py-3.5 border-b border-white/5 text-xs font-black uppercase tracking-widest transition-colors ${isActive(link.path) ? 'text-creamypeach' : 'text-white/70 hover:text-white'}`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Bottom Callouts & Mobile Auth */}
          <div className="space-y-4 pt-6 border-t border-white/10">
            <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
              <p className="text-[9px] font-black text-white/60 uppercase tracking-widest">
                Get a free 3D design session
              </p>
              <button role="button" className="text-creamypeach font-black text-[10px] uppercase tracking-widest hover:underline">
                Book Now →
              </button>
            </div>

            {token && user ? (
              <div className="grid grid-cols-[3fr_1fr] gap-3">
                <Link to={getDashboardPath()} onClick={() => setIsMobileMenuOpen(false)} className="w-full">
                  <button role="button" className="w-full bg-white text-[#152530] text-center py-3.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] active:scale-95 transition-all">
                    👤 {user.name || 'Dashboard'}
                  </button>
                </Link>
                <button
                  role="button"
                  onClick={() => { setIsMobileMenuOpen(false); handleLogoutClick(); }}
                  className="w-full bg-red-600/30 border border-red-500/40 text-red-200 flex items-center justify-center rounded-xl py-3.5"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <Link to="/login" state={{ from: location.pathname }} onClick={() => setIsMobileMenuOpen(false)} className="w-full">
                  <button role="button" className="w-full bg-white text-[#152530] text-center py-3.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] active:scale-95 transition-all">
                    Login
                  </button>
                </Link>
                <Link to="/register" state={{ from: location.pathname }} onClick={() => setIsMobileMenuOpen(false)} className="w-full">
                  <button role="button" className="w-full bg-white/10 border border-white/20 text-white text-center py-3.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] active:scale-95 transition-all">
                    Register
                  </button>
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
};

export default Navbar;
