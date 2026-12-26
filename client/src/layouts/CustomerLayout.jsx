import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Menu, X } from "lucide-react";
import { logout } from "../redux/authSlice";
import NotificationToast from "../components/common/NotificationToast";
import SEO from "../components/common/SEO";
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
  label: "🛍️ My Orders",
  path: "/customer/orders"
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
  return <div className="bg-bg text-ink flex flex-col lg:flex-row h-screen overflow-hidden">
      <SEO
        title="My Account | Somyalaya"
        description="Manage your projects, quotations, appointments, payments and orders with Somyalaya."
        image="https://www.somyalaya.com/og/customer-dashboard.jpg"
        url="https://www.somyalaya.com/customer/dashboard"
        organization={false}
        noIndex
      />

      {}
      <div className="lg:hidden flex items-center justify-between h-16 px-4 bg-card border-b shrink-0 z-30">
        <h2 className="text-base font-bold uppercase tracking-tight">Somyalaya</h2>
        <button type="button" aria-label="Toggle menu" onClick={() => setIsSidebarOpen(o => !o)} className="p-2 rounded-lg transition-colors">
          {isSidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {}
      {isSidebarOpen && <div className="lg:hidden fixed inset-0 z-40" onClick={() => setIsSidebarOpen(false)} />}

      {}
      <div className={`sy-sidebar w-64 max-w-[85vw] bg-surface fixed lg:static inset-y-0 left-0 h-full shadow-xl flex flex-col justify-between z-50 border-r  transform transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div>
          {}
          <div className="px-6 py-8 text-center">
            <h2 className="text-lg font-bold uppercase tracking-tight">
              Somyalaya
            </h2>
            <p className="text-xs mt-1 uppercase tracking-widest">Customer Panel</p>
          </div>

          {}
          <div className="border-t pt-2"></div>

          {}
          <nav className="p-4 space-y-1.5">
            {NAV_ITEMS.map(item => {
            const isActive = location.pathname === item.path;
            return <Link key={item.path} to={item.path} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${isActive ? "  border  shadow-xs font-semibold scale-[0.98]" : "  "}`}>
                  {item.label}
                </Link>;
          })}
          </nav>
        </div>

        {}
        <div className="p-4">
          {}
          <div className="border-t -mx-4 mb-4"></div>
          
          <button onClick={handleLogout} className="w-full px-4 py-3 rounded-xl text-sm font-medium transition-all text-left">
            Logout
          </button>
        </div>
      </div>

      {}
      <div className="flex-1 min-w-0 overflow-auto p-4 sm:p-6 lg:p-8">
        {children}
      </div>

      {}
      <NotificationToast role="customer" />
    </div>;
};
export default CustomerLayout;