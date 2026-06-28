import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, X } from 'lucide-react';
import { logout } from '../redux/authSlice';
import NotificationToast from "../components/common/NotificationToast";

const NAV = [{
  label: '📊 Dashboard',
  path: 'dashboard'
}, {
  label: '📁 Projects',
  path: 'projects'
}, {
  label: '🧾 Quotations',
  path: 'quotations'
}, {
  label: '📅 Appointments',
  path: 'appointments'
}, {
  label: '💳 Payments',
  path: 'payments'
}, {
  label: '🧾 Invoices',
  path: 'invoices'
}, {
  label: '🖼️ Portfolio',
  path: 'portfolio'
}, {
  label: '💰 Revenue',
  path: 'revenue'
}, {
  label: "🧾 Wallet",
  path: "wallet"
}, {
  label: '👤 Profile',
  path: 'profile'
}];

export default function DesignerLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector(s => s.auth);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-babyblossom text-obsidianplum overflow-hidden">
      
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between h-16 px-4 bg-onionwhite border-b border-onionwhite shrink-0 z-30">
        <h1 className="text-base font-bold text-white">Somyalaya <span className="text-greycarmine text-xs font-normal">Designer</span></h1>
        <button type="button" aria-label="Toggle menu" onClick={() => setIsSidebarOpen(o => !o)} className="text-white p-2 rounded-lg hover:bg-greycarmine/40 transition-colors">
          {isSidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
     
      {/* Mobile Overlay */}
      {isSidebarOpen && <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setIsSidebarOpen(false)} />}

      {/* 🧭 Sidebar Panel (Applied proper visible border) */}
      <div className={`w-64 max-w-[85vw] bg-onionwhite text-white fixed lg:static inset-y-0 left-0 h-full flex flex-col justify-between z-50 p-5 rounded-none transition-transform lg:transition-all duration-300 transform border-r border-creamypeach/40 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
  <div>
    <div className="mb-8">
      <h1 className="text-xl font-bold text-white text-center">Somyalaya</h1>
      <p className="text-xs text-greycarmine mt-1 text-center">Designer Panel</p>
    </div>
    <div className="border-t border-onionwhite -mx-5 px-5 pt-4 mb-4"></div>
    
    <nav className="space-y-1.5">
      {NAV.map(item => (
        <NavLink 
          key={item.path} 
          to={item.path} 
          className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${
            isActive 
              ? 'bg-obsidianplum text-creamypeach border border-creamypeach/20 shadow-xs font-semibold scale-[0.98]' 
              : 'text-greycarmine hover:bg-greycarmine/20 hover:text-white'
          }`}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  </div>

  <div className="border-t border-onionwhite -mx-5 px-5 pt-4">
    <button 
      onClick={handleLogout} 
      className="w-full px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-obsidianplum hover:text-red-300 transition-all text-left"
    >
      🚪 Logout
    </button>
  </div>
</div>

      {/* 🖥️ Main Content Area */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 min-w-0">
        <Outlet />
      </div>

      <NotificationToast role="designer" />
    </div>
  );
}