import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadUser } from './redux/authSlice';
import Ourdesigners from './components/public/Designers/Ourdesigners';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './routes/ProtectedRoute';
import DesignerProfile from './components/public/Designers/DesignerProfile';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Home from './pages/public/Home/Home';
import About from './pages/public/About/About';
import Contact from './pages/public/Contact/Contact';
import Blueprint from './pages/public/Blueprint/Blueprint';
import MaterialLab from './pages/public/MaterialLab/MaterialLab';
import Network from './pages/public/Network/Network';
import AdminInfo from './pages/public/Admin/Admin';
import PaletteStaging from './components/public/Home/PaletteStaging';
import PaletteStagingView from './components/public/Home/PaletteStagingView';
import PortfolioCategory from './pages/public/Portfolio/PortfolioCategory';
import Discover from './pages/public/Discover/discover';
import CuratedDesigns from './pages/public/Inspiration/CuratedDesigns';
<<<<<<< HEAD
import DecorStore from './pages/public/DecorStore/DecorStore';
import ProductDetail from './pages/public/DecorStore/ProductDetail';
import CartPage from './pages/public/DecorStore/Cart';
import Checkout from './pages/public/DecorStore/Checkout';
import OrderSuccess from './pages/public/DecorStore/OrderSuccess';
=======
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
import CustomerRoutes from './routes/CustomerRoutes';
import AdminRoutes from './routes/AdminRoutes';
import DesignerRoutes from './routes/DesignerRoutes';
import PrivacyPolicy from './pages/Approval/PrivacyPolicy';
import TermsAndConditions from './pages/Approval/Terms&Conditions';
import RefundPolicy from './pages/Approval/RefundPolicy';
import Designerpayout from './pages/Approval/Designerpayout';
import PayoutPolicy from './pages/Approval/PayoutPolicy';
import CommissionDisclosure from './pages/Approval/CommissionDisclosure';
import BecomePartner from "./pages/Approval/BecomePartner";
import Workasfreelancer from './pages/Approval/Workasfreelancer';
import Collaboratewithus from './pages/Approval/Collaboratewithus';

const AppContent = () => {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');
  const isCustomerPage = location.pathname.startsWith('/customer');
  const isDesignerPage = location.pathname.startsWith('/designer/') || location.pathname === '/designer';
  const isDiscoverPage = location.pathname.toLowerCase() === '/discover';
  const hideLayout = isAdminPage || isCustomerPage || isDesignerPage;
  const hideFooter = hideLayout || isDiscoverPage;
  return <>
      {!hideLayout && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/network" element={<Network />} />
        <Route path="/admin-info" element={<AdminInfo />} />
        <Route path="/blueprint" element={<Blueprint />} />
        <Route path="/blueprint/:roomName" element={<Blueprint />} />
        <Route path="/material-lab" element={<MaterialLab />} />
        <Route path="/palette-staging" element={<PaletteStaging />} />
        <Route path="/all-materials" element={<PaletteStagingView />} />
        <Route path="/designers" element={<Ourdesigners />} />
        <Route path="/designers/:id" element={<DesignerProfile />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsAndConditions />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        <Route path="/designer-payout" element={<Designerpayout />} />
        <Route path="/payout-policy" element={<PayoutPolicy />} />
        <Route path="/commission" element={<CommissionDisclosure />} />
        <Route path="/BecomePartner" element={<BecomePartner />} />
        <Route path="/Workasfreelancer" element={<Workasfreelancer />} />
        <Route path="/Collaboratewithus" element={<Collaboratewithus />} />
        <Route path="/portfolio/:category" element={<PortfolioCategory />} />
        <Route path="/portfolio/:category/:subCategory" element={<PortfolioCategory />} />
        <Route path="/Discover" element={<Discover />} />
        <Route path="/inspiration/:slug" element={<CuratedDesigns />} />
<<<<<<< HEAD
        <Route path="/decor-store" element={<DecorStore />} />
        <Route path="/decor-store/cart" element={<CartPage />} />
        <Route path="/decor-store/checkout" element={<Checkout />} />
        <Route path="/decor-store/order-success" element={<OrderSuccess />} />
        <Route path="/decor-store/:slug" element={<ProductDetail />} />
=======
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/customer/*" element={<ProtectedRoute role="customer"><CustomerRoutes /></ProtectedRoute>} />
        <Route path="/admin/*" element={<ProtectedRoute role="admin"><AdminRoutes /></ProtectedRoute>} />
        <Route path="/designer/*" element={<ProtectedRoute role="designer"><DesignerRoutes /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!hideFooter && <Footer />}
    </>;
};
export default function App() {
  const dispatch = useDispatch();
  const {
    token,
    loading
  } = useSelector(s => s.auth);
  useEffect(() => {
    if (token) dispatch(loadUser());
  }, [token, dispatch]);
  if (token && loading) return <div className="flex items-center justify-center min-h-screen bg-obsidianplum">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>;
  return <Router>
      <AppContent />
    </Router>;
}