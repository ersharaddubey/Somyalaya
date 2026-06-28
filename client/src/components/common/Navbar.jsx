import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  // COLLECTION टैब को सही पाथ और क्वेरी स्ट्रिंग के साथ जोड़ा गया है
  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Network', path: '/Network' },
    { name: 'Collection', path: '/all-materials' },
    { name: 'Designers', path: '/designers' },
    { name: 'Discover', path: '/Discover' },
    { name: 'Contact', path: '/contact' }
  ];

  // नॉर्मल पाथ और क्वेरी पैरामीटर दोनों को चेक करने के लिए हेल्पर फ़ंक्शन
  const isActive = (linkPath) => {
    if (linkPath.includes('?')) {
      return `${location.pathname}${location.search}` === linkPath;
    }
    return location.pathname === linkPath;
  };

  return (
    <>
      <nav className={`fixed top-0 left-0 w-full h-20 z-[100] transition-all duration-500 ${scrolled ? 'bg-babyblossom/95 backdrop-blur-xl shadow-lg' : 'bg-babyblossom'}`}>
        <div className="max-w-[1440px] mx-auto h-full px-6 md:px-12 flex justify-between items-center">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-1 group z-50">
            <span className="text-3xl font-black tracking-tighter text-obsidianplum group-hover:text-creamypeach transition-colors">
              Somyalaya
            </span>
            <span className="h-2 w-2 rounded-full bg-creamypeach mt-2 animate-pulse"></span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center space-x-6 lg:space-x-8">
            {navLinks.map(link => (
              <Link 
                key={link.name} 
                to={link.path} 
                className={`text-[11px] font-black uppercase tracking-[0.2em] transition-all relative group ${isActive(link.path) ? 'text-creamypeach' : 'text-greycarmine hover:text-obsidianplum'}`}
              >
                {link.name}
                <span className={`absolute -bottom-1 left-0 h-0.5 bg-creamypeach transition-all duration-300 ${isActive(link.path) ? 'w-full' : 'w-0 group-hover:w-full'}`} />
              </Link>
            ))}
          </div>

          {/* Desktop Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Link to="/login">
              <button
                role="button"
                className="bg-obsidianplum text-white px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-creamypeach transition-all shadow-md active:scale-95"
              >
                Login
              </button>
            </Link>
          </div>

          {/* Hamburger Menu Button */}
          <button
            role="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-obsidianplum hover:text-creamypeach transition-colors p-2 z-50"
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <div className={`md:hidden fixed inset-0 z-[90] pt-24 px-6 pb-8 overflow-y-auto transition-transform duration-500 ease-in-out backdrop-blur-2xl bg-[var(--color-glass-sidebar)] border-l border-[var(--color-border-glass-subtle)] shadow-[var(--shadow-sidebar-depth)] ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full justify-between">

          {/* Mobile Links */}
          <div className="space-y-1">
            {navLinks.map(link => (
              <Link 
                key={link.name} 
                to={link.path} 
                onClick={() => setIsMobileMenuOpen(false)} 
                className={`block py-3 border-b border-[var(--color-border-glass-subtle)] text-sm font-black uppercase tracking-widest transition-colors ${isActive(link.path) ? 'text-creamypeach' : 'text-obsidianplum hover:text-creamypeach'}`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Mobile Footer Auth */}
          <div className="space-y-4 pt-6 border-t border-[var(--color-border-glass-subtle)]">
            <div className="bg-[var(--color-glass-staging)] backdrop-blur-md p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
              <p className="text-[9px] font-black text-greycarmine uppercase tracking-widest">
                Get a free 3D design session
              </p>
              <button role="button" className="text-creamypeach font-black text-[10px] uppercase tracking-widest hover:underline">
                Book Now →
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="w-full">
                <button role="button" className="w-full bg-obsidianplum text-white text-center py-3.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] active:scale-95 transition-all">
                  Login
                </button>
              </Link>
              <Link to="/register" onClick={() => setIsMobileMenuOpen(false)} className="w-full">
                <button role="button" className="w-full bg-babyblossom border-2 border-obsidianplum text-obsidianplum text-center py-3.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] active:scale-95 transition-all">
                  Register
                </button>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default Navbar;