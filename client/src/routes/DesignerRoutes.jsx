import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DesignerLayout from '../layouts/DesignerLayout';
import Dashboard from '../pages/designer/Dashboard/Dashboard';
import Projects from '../pages/designer/Projects/Project';
import Leads from '../pages/designer/Leads/Leads';
import Appointments from '../pages/designer/Appointments/Appointments';
import Quotations from '../pages/designer/Quotations/Quotations';
import Payments from '../pages/designer/Payments/Payments';
import Invoices from '../pages/designer/Invoices/Invoices';
import Revenue from '../pages/designer/Revenue/Revenue';
import Wallet from '../pages/designer/Wallet/Wallet';
import Profile from '../pages/designer/Profile/Profile';
import Analytics from '../pages/designer/Analytics/Analytics';
import Portfolio from '../pages/designer/Portfolio/Portfolio';

export default function DesignerRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DesignerLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="leads" element={<Leads />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="quotations" element={<Quotations />} />
        <Route path="payments" element={<Payments />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="revenue" element={<Revenue />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="profile" element={<Profile />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="portfolio" element={<Portfolio />} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>
    </Routes>
  );
}
