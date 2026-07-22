import React from 'react';
import { Link } from 'react-router-dom';
export default function Dashboard() {
  const navigationPages = [{
    label: 'Projects',
    icon: '📁',
    path: '/designer/projects',
    desc: 'Manage your active designer projects'
  }, {
    label: 'Appointments',
    icon: '📅',
    path: '/designer/appointments',
    desc: 'Track and schedule customer meets'
  }, {
    label: 'Invoices',
    icon: '🧾',
    path: '/designer/invoices',
    desc: 'Create milestone invoices and track bills'
  }, {
    label: 'Revenue',
    icon: '💰',
    path: '/designer/revenue',
    desc: 'View complete earning statements'
  }, {
    label: 'Quotations',
    icon: '📋',
    path: '/designer/quotations',
    desc: 'Manage admin approvals and quotes'
  }, {
    label: 'Wallet',
    icon: '💳',
    path: '/designer/wallet',
    desc: 'Referral earnings and rewards log'
  }, {
    label: 'Profile',
    icon: '👤',
    path: '/designer/profile',
    desc: 'Update interior designer portfolio profile'
  }, {
    label: 'Portfolio',
    icon: '📸',
    path: '/designer/portfolio',
    desc: 'Studio gallery and client case studies'
  }];
  return <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      
      <div className="border-b pb-4">
        <h2 className="text-xl font-bold tracking-wide uppercase">Dashboard & Navigator</h2>
        <p className="text-xs font-medium mt-1">Select a core workspace module below</p>
      </div>
      
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {navigationPages.map(page => <Link key={page.path} to={page.path} className="group block backdrop-blur-md rounded-2xl p-5 border shadow-[var(--)] bg-card  hover:scale-[1.02] transition-all duration-200">
            
            <div className="text-2xl mb-3 group-hover:scale-110 transition-transform duration-200 inline-block">
              {page.icon}
            </div>
            
            <div className="text-sm font-bold tracking-wide uppercase transition-colors">
              {page.label}
            </div>
            
            <p className="text-xs mt-1.5 line-clamp-2 font-medium leading-relaxed">
              {page.desc}
            </p>
          </Link>)}
      </div>
    </div>;
}
