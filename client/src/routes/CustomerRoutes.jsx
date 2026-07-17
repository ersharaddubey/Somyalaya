import { Routes, Route } from "react-router-dom";
import CustomerLayout from "../layouts/CustomerLayout";
import CustomerDashboard from "../pages/customer/Dashboard/CustomerDashboard";
import CustomerProfile from "../pages/customer/Profile/CustomerProfile";
import MyProjects from "../pages/customer/Projects/MyProjects";
import Appointments from "../pages/customer/Appointments/Appointments";
import Quotations from "../pages/customer/Quotations/Quotations";
import Payments from "../pages/customer/Payments/Payments";
import Wallet from "../pages/customer/Wallet/Wallet";
import Invoices from "../pages/customer/Invoices/Invoices";
import MyWarranties from "../pages/customer/Warranties/MyWarranties";
<<<<<<< HEAD
import MyOrders from "../pages/customer/Orders/MyOrders";
=======
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
import PortfolioCategory from '../pages/public/Portfolio/PortfolioCategory';
const CustomerRoutes = () => {
  return <CustomerLayout>
      <Routes>
        <Route path="dashboard" element={<CustomerDashboard />} />
        <Route path="profile" element={<CustomerProfile />} />
        <Route path="projects" element={<MyProjects />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="quotations" element={<Quotations />} />
        <Route path="payments" element={<Payments />} />
        <Route path="Wallet" element={<Wallet />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="warranties" element={<MyWarranties />} />
<<<<<<< HEAD
        <Route path="orders" element={<MyOrders />} />
=======
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
        <Route path="*" element={<CustomerDashboard />} />
        <Route path="/portfolio/:category" element={<PortfolioCategory />} />
        <Route path="/portfolio/:category/:subCategory" element={<PortfolioCategory />} />
      </Routes>
    </CustomerLayout>;
};
export default CustomerRoutes;
