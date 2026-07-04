import { Routes, Route, Navigate } from 'react-router-dom';
import DesignerLayout from '../layouts/DesignerLayout';
import Dashboard from '../pages/designer/Dashboard/Dashboard';
import Portfolio from '../pages/designer/Portfolio/Portfolio';
import Profile from '../pages/designer/Profile/Profile';
import Projects from '../pages/designer/Projects/Project';
import Quotations from '../pages/designer/Quotations/Quotations';
import Revenue from '../pages/designer/Revenue/Revenue';
import Appointments from '../pages/designer/Appointments/Appointments';
import Payments from '../pages/designer/Payments/Payments';
import Wallet from "../pages/designer/Wallet/Wallet";
import Invoices from '../pages/designer/Invoices/Invoices';
const DesignerRoutes = () => <Routes>
    <Route path="/" element={<DesignerLayout />}>
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="portfolio" element={<Portfolio />} />
      <Route path="profile" element={<Profile />} />
      <Route path="projects" element={<Projects />} />
      <Route path="quotations" element={<Quotations />} />
      <Route path="revenue" element={<Revenue />} />
      <Route path="appointments" element={<Appointments />} />
        <Route path="Wallet" element={<Wallet />} />
      <Route path="payments" element={<Payments />} />
      <Route path="invoices" element={<Invoices />} />
    </Route>
  </Routes>;
export default DesignerRoutes;
