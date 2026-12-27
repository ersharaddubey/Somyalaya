import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { logout } from '../redux/authSlice';
import NotificationToast from '../components/common/NotificationToast';
import SEO from '../components/common/SEO';

const NAV_ITEMS = [{
  label: 'Console Home',
  section: 'home',
  match: s => s === 'home',
  onClick: (set) => set('home')
}, {
  label: 'Projects',
  section: 'projects',
  match: s => s === 'projects',
  onClick: set => set('projects')
}, {
  label: 'Slider Manager',
  section: 'slider',
  match: s => s === 'slider',
  onClick: (set, reset) => {
    reset();
    set('slider');
  }
}, {
  label: 'Home Staging',
  section: 'palette',
  match: s => s === 'palette',
  onClick: (set, reset) => {
    reset();
    set('palette');
  }
}, {
  label: 'Client Leads',
  section: 'leads',
  match: s => s === 'leads',
  onClick: set => set('leads')
}, {
  label: 'Blueprint',
  section: 'blueprint',
  match: s => s === 'blueprint',
  onClick: (set, reset) => {
    reset();
    set('blueprint');
  }
}, {
  label: 'Network Feed',
  section: 'network',
  match: s => s === 'network',
  onClick: set => set('network')
}, {
  label: 'Financial Invoices',
  section: 'invoices',
  match: s => s === 'invoices',
  onClick: (set, reset) => {
    reset();
    set('invoices');
  }
}, {
  label: 'Appointments',
  section: 'appointments',
  match: s => s === 'appointments',
  onClick: set => set('appointments')
}, {
  label: 'Quotation Approvals',
  section: 'quotation-approvals',
  match: s => s === 'quotation-approvals',
  onClick: set => set('quotation-approvals')
}, {
  label: 'Verify & Reviews',
  section: 'designer-moderation',
  match: s => s === 'designer-moderation',
  onClick: set => set('designer-moderation')
}, {
  label: 'Image Catalog',
  section: 'image-catalog',
  match: s => s === 'image-catalog',
  onClick: set => set('image-catalog')
}, {
  label: 'Discover Q&A',
  section: 'discover',
  match: s => s === 'discover',
  onClick: set => set('discover')
}, {
  label: 'Wallet Manager',
  section: 'wallets',
  match: s => s === 'wallets',
  onClick: set => set('wallets')
}, {
  label: 'Decor Store Products',
  section: 'products',
  match: s => s === 'products',
  onClick: set => set('products')
}, {
  label: 'Decor Store Orders',
  section: 'decor-orders',
  match: s => s === 'decor-orders',
  onClick: set => set('decor-orders')
}, {
  label: 'Bulk Import CSV',
  section: 'bulk-import',
  match: s => s === 'bulk-import',
  onClick: (set, reset) => {
    if (reset) reset();
    set('bulk-import');
  }
}];

const AdminLayout = ({
  children,
  currentSection,
  setCurrentSection,
  resetEditState,
  category,
  setCategory
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [currentSection]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleNavClick = item => {
    item.onClick(setCurrentSection, resetEditState, setCategory);
    setIsSidebarOpen(false);
  };

  return (
    <div className="h-screen w-screen max-w-full antialiased overflow-hidden lg:flex bg-bg text-ink">
      <SEO
        title="Admin Console | Somyalaya"
        description="Somyalaya internal admin console."
        image="https://www.somyalaya.com/og/admin-console.jpg"
        url="https://www.somyalaya.com/admin"
        organization={false}
        noIndex
      />

      {/* Mobile top bar */}
      <div className="lg:hidden flex items-center justify-between h-16 px-4 bg-surface border-b border-line shrink-0">
        <div className="flex items-center gap-1 cursor-pointer select-none" onClick={() => setCurrentSection('home')}>
          <h2 className="text-sm font-bold tracking-tight uppercase leading-none text-ink">
            Somyalaya <span className="font-light italic lowercase text-brand">studio.</span>
          </h2>
        </div>
        <button type="button" aria-label="Toggle menu" onClick={() => setIsSidebarOpen(o => !o)} className="p-2 rounded-lg text-ink hover:bg-brand-soft hover:text-brand transition-colors">
          {isSidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {isSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-ink/40" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div className={`fixed lg:static inset-y-0 left-0 z-50 w-[18rem] max-w-[85vw] h-full sy-sidebar bg-surface text-ink p-6 shadow-xl flex flex-col justify-between overflow-hidden border-r border-line shrink-0 transform transition-transform duration-300 ease-in-out ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0`}>
        <div
          className="mt-4 mb-6 px-2 cursor-pointer select-none shrink-0"
          onClick={() => {
            setCurrentSection('home');
            setIsSidebarOpen(false);
          }}
        >
          <h2 className="text-lg font-bold tracking-tight uppercase leading-none text-ink">
            Somyalaya<br />
            <span className="text-3xl font-light italic tracking-normal lowercase text-brand">studio.</span>
          </h2>
          <p className="text-[9px] font-bold mt-2 uppercase tracking-[0.2em] text-muted">Administrative Control</p>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 space-y-1.5 custom-scrollbar mb-4 min-h-0">
          {NAV_ITEMS.map(item => {
            const isActive = item.match(currentSection, category);
            return (
              <div
                key={item.section}
                role="button"
                tabIndex={0}
                onClick={() => handleNavClick(item)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') handleNavClick(item);
                }}
                className={`w-full text-left px-4 py-3.5 rounded-xl font-bold transition-all text-[11px] uppercase tracking-widest flex items-center gap-3 cursor-pointer select-none ${
                  isActive
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-ink-soft hover:bg-brand-soft hover:text-brand'
                }`}
              >
                {item.label}
              </div>
            );
          })}
        </div>

        <div className="px-2 pb-2 border-t border-line pt-4 bg-surface shrink-0">
          <div
            role="button"
            tabIndex={0}
            onClick={handleLogout}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') handleLogout();
            }}
            className="w-full px-4 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 cursor-pointer select-none text-ink-soft hover:bg-brand-soft hover:text-brand"
          >
            Logout
          </div>
        </div>
      </div>

      <div className="flex-1 min-w-0 h-[calc(100%-4rem)] lg:h-full overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8 custom-scrollbar bg-bg text-ink">
        {children}
      </div>

      <NotificationToast role="admin" />
    </div>
  );
};

export default AdminLayout;
