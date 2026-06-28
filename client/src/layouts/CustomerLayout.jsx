import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Menu, X } from "lucide-react";
import { logout } from "../redux/authSlice";
import NotificationToast from "../components/common/NotificationToast";

const NAV_ITEMS = [{
  label: "🏠 Dashboard",
  path: "/customer/dashboard"
}, {
  label: "📁 My Projects",
  path: "/customer/projects"
}, {
  label: "📋 Quotations",
  path: "/customer/quotations"
}, {
  label: "📅 Appointments",
  path: "/customer/appointments"
}, {
  label: "💰 Payments",
  path: "/customer/payments"
}, {
  label: "🧾 Invoices",
  path: "/customer/invoices"
}, {
  label: "🛡️ My Warranties",
  path: "/customer/warranties"
}, {
  label: "🧾 Wallet",
  path: "/customer/Wallet"
}, {
  label: "👤 Profile",
  path: "/customer/profile"
}];

const CustomerLayout = ({
  children
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-babyblossom text-obsidianplum overflow-hidden">

      {/* Mobile Top Header */}
      <div className="lg:hidden flex items-center justify-between h-16 px-4 bg-onionwhite border-b border-onionwhite shrink-0 z-30">
        <h2 className="text-base font-bold text-creamypeach uppercase tracking-tight">Somyalaya</h2>
        <button type="button" aria-label="Toggle menu" onClick={() => setIsSidebarOpen(o => !o)} className="text-greycarmine p-2 rounded-lg hover:bg-greycarmine/20 transition-colors">
          {isSidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Overlay */}
      {isSidebarOpen && <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setIsSidebarOpen(false)} />}

      {/* 🧭 Customer Sidebar Panel */}
      <div className={`w-64 max-w-[85vw] bg-onionwhite fixed lg:static inset-y-0 left-0 h-full shadow-xl flex flex-col justify-between z-50 border-r border-creamypeach/40 transform transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div>
          {/* Header Area */}
          <div className="px-6 py-8 text-center">
            <h2 className="text-lg font-bold text-creamypeach uppercase tracking-tight">
              Somyalaya
            </h2>
            <p className="text-xs text-greycarmine mt-1 uppercase tracking-widest">Customer Panel</p>
          </div>

          {/* Top Divider Line (Wall-to-Wall, No Left/Right Gap) */}
          <div className="border-t border-onionwhite pt-2"></div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            {NAV_ITEMS.map(item => {
              const isActive = location.pathname === item.path;
              return (
                <Link 
                  key={item.path} 
                  to={item.path} 
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${
                    isActive 
                      ? "bg-obsidianplum text-creamypeach border border-creamypeach/20 shadow-xs font-semibold scale-[0.98]" 
                      : "text-greycarmine hover:text-white hover:bg-greycarmine/60"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Logout Section Area */}
        <div className="p-4">
          {/* Bottom Divider Line (Wall-to-Wall, No Left/Right Gap) */}
          <div className="border-t border-onionwhite -mx-4 mb-4"></div>
          
          <button 
            onClick={handleLogout} 
            className="w-full px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-obsidianplum hover:text-red-300 transition-all text-left"
          >
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 overflow-auto bg-babyblossom p-4 sm:p-6 lg:p-8">
        {children}
      </div>

      {/* Toast Notification System */}
      <NotificationToast role="customer" />
    </div>
  );
};

export default CustomerLayout;