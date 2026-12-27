import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { loadUser } from './redux/authSlice';
import SEO from './components/common/SEO';

// Public Components
import Ourdesigners from './components/public/Designers/Ourdesigners';
import DesignerProfile from './components/public/Designers/DesignerProfile';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import PaletteStaging from './components/public/Home/PaletteStaging';
import PaletteStagingView from './components/public/Home/PaletteStagingView';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Public Pages
import Home from './pages/public/Home/Home';
import About from './pages/public/About/About';
import Contact from './pages/public/Contact/Contact';
import Blueprint from './pages/public/Blueprint/Blueprint';
import MaterialLab from './pages/public/MaterialLab/MaterialLab';
import Network from './pages/public/Network/Network';
import AdminInfo from './pages/public/Admin/Admin';
import PortfolioCategory from './pages/public/Portfolio/PortfolioCategory';
import Discover from './pages/public/Discover/discover';
import CuratedDesigns from './pages/public/Inspiration/CuratedDesigns';

// E-commerce / Decor Store
import DecorStore from './pages/public/DecorStore/DecorStore';
import ProductDetail from './pages/public/DecorStore/ProductDetail';
import CartPage from './pages/public/DecorStore/Cart';
import Checkout from './pages/public/DecorStore/Checkout';
import OrderSuccess from './pages/public/DecorStore/OrderSuccess';

// Protected & Nested Routes
import ProtectedRoute from './routes/ProtectedRoute';
import CustomerRoutes from './routes/CustomerRoutes';
import AdminRoutes from './routes/AdminRoutes';
import DesignerRoutes from './routes/DesignerRoutes';

// Static / Policy Pages
import PrivacyPolicy from './pages/Approval/PrivacyPolicy';
import TermsAndConditions from './pages/Approval/Terms&Conditions';
import RefundPolicy from './pages/Approval/RefundPolicy';
import Designerpayout from './pages/Approval/Designerpayout';
import PayoutPolicy from './pages/Approval/PayoutPolicy';
import CommissionDisclosure from './pages/Approval/CommissionDisclosure';
import BecomePartner from './pages/Approval/BecomePartner';
import Workasfreelancer from './pages/Approval/Workasfreelancer';
import Collaboratewithus from './pages/Approval/Collaboratewithus';

// SEO Configurations
// Note: '/about', '/network', and '/decor-store' are intentionally NOT listed
// here — those pages render their own <SEO> component with more specific
// title/description/schema, which would otherwise fight this map's generic
// Helmet tags for the same route.
const SEO_MAP = {
  '/': {
    title: 'Luxury Interior Design | Somyalaya',
    description: 'Luxury interior design solutions for residential and commercial spaces.',
  },
  '/contact': {
    title: 'Contact Somyalaya',
    description: 'Get in touch with Somyalaya for interior design consultation.',
  },
  '/material-lab': {
    title: 'Material Lab | Somyalaya',
    description: 'Discover premium interior materials.',
  },
};

const AppContent = () => {
  const location = useLocation();
  const path = location.pathname.toLowerCase();

  const currentSEO = SEO_MAP[path] || {
    title: 'Somyalaya',
    description: 'Luxury Interior Design',
  };

  const isAdminPage = path.startsWith('/admin/');
  const isCustomerPage = path.startsWith('/customer/');
  const isDesignerPage = path.startsWith('/designer/');
  const isDiscoverPage = path === '/discover';

  const hideLayout = isAdminPage || isCustomerPage || isDesignerPage;
  const hideFooter = hideLayout || isDiscoverPage;

  return (
    <>
      <Helmet>
        <title>{currentSEO.title}</title>
        <meta name="description" content={currentSEO.description} />
        <link
          rel="canonical"
          href={`https://www.somyalaya.com${location.pathname}`}
        />
      </Helmet>

      {/* Site-wide Organization + LocalBusiness JSON-LD (schema only, no title/meta).
          WebSite + SearchAction is emitted only on the homepage — it's a
          site-level entity, so repeating it on every route just duplicates
          the same object for no benefit. */}
      <SEO organization localBusiness website={path === '/'} schemaOnly />

      {!hideLayout && <Navbar />}

      <Routes>
        {/* Public Main Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/network" element={<Network />} />
        <Route path="/admin-info" element={<ProtectedRoute role="admin"><AdminInfo /></ProtectedRoute>} />
        
        {/* Design Tools & Catalog */}
        <Route path="/blueprint" element={<Blueprint />} />
        <Route path="/blueprint/:roomName" element={<Blueprint />} />
        <Route path="/material-lab" element={<MaterialLab />} />
        <Route path="/palette-staging" element={<PaletteStaging />} />
        <Route path="/all-materials" element={<PaletteStagingView />} />
        
        {/* Designers */}
        <Route path="/designers" element={<Ourdesigners />} />
        <Route path="/designers/:id" element={<DesignerProfile />} />
        
        {/* Policy & Static Pages */}
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsAndConditions />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        <Route path="/designer-payout" element={<Designerpayout />} />
        <Route path="/payout-policy" element={<PayoutPolicy />} />
        <Route path="/commission" element={<CommissionDisclosure />} />
        <Route path="/becomepartner" element={<BecomePartner />} />
        <Route path="/workasfreelancer" element={<Workasfreelancer />} />
        <Route path="/collaboratewithus" element={<Collaboratewithus />} />
        
        {/* Portfolio & Inspiration */}
        <Route path="/portfolio/:category" element={<PortfolioCategory />} />
        <Route path="/portfolio/:category/:subCategory" element={<PortfolioCategory />} />
        <Route path="/discover" element={<Discover />} />
        <Route path="/inspiration/:slug" element={<CuratedDesigns />} />
        
        {/* Store Routes */}
        <Route path="/decor-store" element={<DecorStore />} />
        <Route path="/decor-store/cart" element={<CartPage />} />
        <Route path="/decor-store/checkout" element={<Checkout />} />
        <Route path="/decor-store/order-success" element={<OrderSuccess />} />
        <Route path="/decor-store/:slug" element={<ProductDetail />} />
        
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Role-Protected Sub-routes */}
        <Route
          path="/customer/*"
          element={
            <ProtectedRoute role="customer">
              <CustomerRoutes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute role="admin">
              <AdminRoutes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/designer/*"
          element={
            <ProtectedRoute role="designer">
              <DesignerRoutes />
            </ProtectedRoute>
          }
        />

        {/* Fallback Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!hideFooter && <Footer />}
    </>
  );
};

export default function App() {
  const dispatch = useDispatch();
  const { token, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(loadUser());
    }
  }, [token, dispatch]);

  if (token && loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" />
      </div>
    );
  }

  return <AppContent />;
}