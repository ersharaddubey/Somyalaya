import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, X, ShoppingBag, User, LogOut } from 'lucide-react';
import { fetchCart } from '../../redux/cartSlice';
import { logout } from '../../redux/authSlice';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { token, user } = useSelector(s => s.auth);
  const { items: cartItems } = useSelector(s => s.cart);
  const cartCount = cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  useEffect(() => {
    if (token && user?.role === 'customer') dispatch(fetchCart());
  }, [token, user, dispatch]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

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
    if (linkPath.includes('?')) return `${location.pathname}${location.search}` === linkPath;
    return location.pathname === linkPath || location.pathname.toLowerCase() === linkPath.toLowerCase();
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'designer') return '/designer/dashboard';
    return '/customer/dashboard';
  };

  return (
    <>
      <nav className={`fixed top-0 left-0 w-full h-[72px] z-[100] transition-all duration-300 border-b ${
        scrolled
          ? 'bg-[rgba(250,248,245,0.92)] backdrop-blur-md border-line shadow-sm'
          : 'bg-paper/95 border-line/80'
      }`}>
        <div className="max-w-[1440px] mx-auto h-full px-6 md:px-12 flex justify-between items-center">

          {/* Brand mark — wordmark always visible for atelier identity */}
          <Link to="/" className="flex items-center gap-3 group z-50 shrink-0">
            {!logoFailed && (
              <img
                src="/logo.png"
                alt=""
                width="140"
                height="40"
                className="h-9 w-auto object-contain opacity-90 group-hover:opacity-100 transition-opacity"
                onError={() => setLogoFailed(true)}
              />
            )}
            <div className="flex flex-col leading-none">
              <span className="font-display text-[17px] md:text-[19px] tracking-[0.04em] text-ink group-hover:text-brand transition-colors">
                Somyalaya
              </span>
              <span className="text-[8px] uppercase tracking-[0.28em] text-muted mt-0.5 font-sans">
                Interior Atelier
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map(link => (
              <Link
                key={link.name}
                to={link.path}
                className={`relative px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  isActive(link.path) ? 'text-brand' : 'text-ink-soft hover:text-brand'
                }`}
              >
                {link.name}
                <span className={`absolute left-2.5 right-2.5 -bottom-0.5 h-[1.5px] bg-brand transition-all duration-300 ${
                  isActive(link.path) ? 'opacity-100' : 'opacity-0'
                }`} />
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/decor-store/cart"
              className="relative p-2 text-ink-soft hover:text-brand transition-colors"
              aria-label="Cart"
            >
              <ShoppingBag size={18} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-brand text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {token && user ? (
              <div className="flex items-center gap-2">
                <Link to={getDashboardPath()}>
                  <button className="sy-button-primary flex items-center gap-2 px-4 py-2 text-[10px] uppercase tracking-[0.12em]">
                    <User size={13} /> {user.name?.split(' ')[0] || 'Account'}
                  </button>
                </Link>
                <button
                  onClick={handleLogoutClick}
                  className="sy-button-icon"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <Link to="/login" state={{ from: location.pathname }}>
                <button className="sy-button-primary px-5 py-2 text-[10px] uppercase tracking-[0.14em]">
                  Login
                </button>
              </Link>
            )}
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-brand"
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Thin gold accent line under nav */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[rgba(184,149,106,0.35)] to-transparent pointer-events-none" />
      </nav>

      {/* Mobile drawer */}
      <div className={`md:hidden fixed inset-0 z-[90] pt-20 px-6 pb-8 overflow-y-auto transition-transform duration-400 ease-out bg-paper text-ink ${
        isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        <div className="flex flex-col h-full justify-between">
          <div className="space-y-0.5 pt-4">
            {navLinks.map(link => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`block py-3.5 border-b border-line text-[11px] font-semibold uppercase tracking-[0.16em] ${
                  isActive(link.path) ? 'text-brand' : 'text-ink-soft'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="space-y-4 pt-6 border-t border-line">
            <div className="bg-canvas border border-line p-4 rounded-lg flex justify-between items-center gap-2">
              <p className="text-[9px] font-semibold uppercase tracking-widest text-ink-soft">
                Free 3D design session
              </p>
              <span className="text-[10px] font-bold uppercase tracking-widest text-brand">Book →</span>
            </div>

            {token && user ? (
              <div className="grid grid-cols-[3fr_1fr] gap-3">
                <Link to={getDashboardPath()} onClick={() => setIsMobileMenuOpen(false)}>
                  <button className="w-full sy-button-primary py-3.5 text-[10px] uppercase tracking-[0.12em]">
                    {user.name || 'Dashboard'}
                  </button>
                </Link>
                <button
                  onClick={() => { setIsMobileMenuOpen(false); handleLogoutClick(); }}
                  className="w-full border border-line-strong flex items-center justify-center rounded-md py-3.5 text-ink hover:border-brand hover:text-brand"
                  aria-label="Logout"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link to="/login" state={{ from: location.pathname }} onClick={() => setIsMobileMenuOpen(false)}>
                  <button className="w-full sy-button-secondary py-3.5 text-[10px] uppercase tracking-[0.12em]">Login</button>
                </Link>
                <Link to="/register" state={{ from: location.pathname }} onClick={() => setIsMobileMenuOpen(false)}>
                  <button className="w-full sy-button-primary py-3.5 text-[10px] uppercase tracking-[0.12em]">Register</button>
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
