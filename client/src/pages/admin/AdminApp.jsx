import React, { useState } from 'react';
import AdminNetworkFeed from './network/AdminNetworkFeed';
import AdminInvoices from './Invoices/AdminInvoices';
import AdminAppointments from './Appointments/Appointments';
import AdminLayout from './layout/AdminLayout';
import DashboardHome from './dashboard/DashboardHome';
import AdminSlider from './slider/AdminSlider';
import AdminPaletteStaging from './palette/AdminPaletteStaging';
import ClientLeads from './leads/ClientLeads';
import AdminBlueprint from './blueprint/AdminBlueprint';
import AdminProjects from './projects/AdminProjects';
import QuotationApprovals from './Quotations/QuotationApprovals';
import AdminDiscover from './discover/AdminDiscover';

export default function AdminApp() {
  const [currentSection, setCurrentSection] = useState('home');
  const [category, setCategory] = useState('');

  const resetEditState = () => {};

  const renderPage = () => {
    switch (currentSection) {
      case 'home':
        return <DashboardHome setCurrentSection={setCurrentSection} />;
      case 'slider':
        return <AdminSlider />;
      case 'palette':
        return <AdminPaletteStaging />;
      case 'leads':
        return <ClientLeads />;
      case 'projects':
        return <AdminProjects />;
      case 'blueprint':
        return <AdminBlueprint />;
      case 'network':
        return <AdminNetworkFeed />;
      case 'invoices':
        return <AdminInvoices />;
      case 'appointments':
        return <AdminAppointments />;
      case 'discover':
        return <AdminDiscover />;
      case 'quotation-approvals':
        return <QuotationApprovals />;
      default:
        return <DashboardHome setCurrentSection={setCurrentSection} />;
    }
  };

  return (
    <AdminLayout
      currentSection={currentSection}
      setCurrentSection={setCurrentSection}
      resetEditState={resetEditState}
      category={category}
      setCategory={setCategory}
    >
      {renderPage()}
    </AdminLayout>
  );
}