import React, { useState } from 'react';
import AdminNetworkFeed from '../pages/admin/network/AdminNetworkFeed';
import AdminInvoices from '../pages/admin/Invoices/AdminInvoices';
import AdminAppointments from '../pages/admin/Appointments/Appointments';
import AdminLayout from '../pages/admin/layout/AdminLayout';
import DashboardHome from '../pages/admin/dashboard/DashboardHome';
import AdminSlider from '../pages/admin/slider/AdminSlider';
import AdminPaletteStaging from '../pages/admin/palette/AdminPaletteStaging';
import ClientLeads from '../pages/admin/leads/ClientLeads';
import AdminBlueprint from '../pages/admin/blueprint/AdminBlueprint';
import AdminProjects from '../pages/admin/projects/AdminProjects';
import QuotationApprovals from '../pages/admin/Quotations/QuotationApprovals';
import AdminDiscover from '../pages/admin/discover/AdminDiscover';
import AdminWallets from '../pages/admin/wallets/AdminWallets';
<<<<<<< HEAD
import AdminProducts from '../pages/admin/products/AdminProducts';
import AdminOrders from '../pages/admin/products/AdminOrders';
import BulkImport from '../pages/admin/BulkImport'; 

=======
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
export default function AdminRoutes() {
  const [currentSection, setCurrentSection] = useState('home');
  const [category, setCategory] = useState('');
  const resetEditState = () => {};
<<<<<<< HEAD

=======
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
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
      case 'wallets':
        return <AdminWallets />;
<<<<<<< HEAD
      case 'products':
        return <AdminProducts />;
      case 'decor-orders':
        return <AdminOrders />;
      case 'quotation-approvals':
        return <QuotationApprovals />;
      
      // 2. Naya case add kiya bulk import render karne ke liye
      case 'bulk-import':
        return <BulkImport />;
        
=======
      case 'quotation-approvals':
        return <QuotationApprovals />;
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
      default:
        return <DashboardHome setCurrentSection={setCurrentSection} />;
    }
  };
<<<<<<< HEAD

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
=======
  return <AdminLayout currentSection={currentSection} setCurrentSection={setCurrentSection} resetEditState={resetEditState} category={category} setCategory={setCategory}>
      {renderPage()}
    </AdminLayout>;
}
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
