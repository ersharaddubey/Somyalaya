import React, { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useHead } from './lib/head';
import ROUTE_SEO from './seo/routes.json';
import { useDispatch, useSelector } from 'react-redux';
import { loadUser } from './redux/authSlice';
import SEO from './components/common/SEO';

// Public Components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// Auth Pages

// Public Pages
import Home from './pages/public/Home/Home';

// E-commerce / Decor Store

// Protected & Nested Routes
import ProtectedRoute from './routes/ProtectedRoute';

// Static / Policy Pages

const Ourdesigners = lazy(() => import('./components/public/Designers/Ourdesigners'));
const DesignerProfile = lazy(() => import('./components/public/Designers/DesignerProfile'));
const PaletteStaging = lazy(() => import('./components/public/Home/PaletteStaging'));
const PaletteStagingView = lazy(() => import('./components/public/Home/PaletteStagingView'));
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const About = lazy(() => import('./pages/public/About/About'));
const Contact = lazy(() => import('./pages/public/Contact/Contact'));
const Blueprint = lazy(() => import('./pages/public/Blueprint/Blueprint'));
const MaterialLab = lazy(() => import('./pages/public/MaterialLab/MaterialLab'));
const Network = lazy(() => import('./pages/public/Network/Network'));
const AdminInfo = lazy(() => import('./pages/public/Admin/Admin'));
const PortfolioCategory = lazy(() => import('./pages/public/Portfolio/PortfolioCategory'));
const Discover = lazy(() => import('./pages/public/Discover/discover'));
const CuratedDesigns = lazy(() => import('./pages/public/Inspiration/CuratedDesigns'));
const DecorStore = lazy(() => import('./pages/public/DecorStore/DecorStore'));
const ProductDetail = lazy(() => import('./pages/public/DecorStore/ProductDetail'));
const CartPage = lazy(() => import('./pages/public/DecorStore/Cart'));
const Checkout = lazy(() => import('./pages/public/DecorStore/Checkout'));
const OrderSuccess = lazy(() => import('./pages/public/DecorStore/OrderSuccess'));
const CustomerRoutes = lazy(() => import('./routes/CustomerRoutes'));
const AdminRoutes = lazy(() => import('./routes/AdminRoutes'));
const DesignerRoutes = lazy(() => import('./routes/DesignerRoutes'));
const CityDesigners = lazy(() => import('./pages/public/Explore/CityDesigners'));
const RegionalGallery = lazy(() => import('./pages/public/Explore/RegionalGallery'));
const ProjectDetail = lazy(() => import('./pages/public/Projects/ProjectDetail'));
const Ideas = lazy(() => import('./pages/public/Explore/Ideas'));
const PrivacyPolicy = lazy(() => import('./pages/Approval/PrivacyPolicy'));
const TermsAndConditions = lazy(() => import('./pages/Approval/Terms&Conditions'));
const RefundPolicy = lazy(() => import('./pages/Approval/RefundPolicy'));
const Designerpayout = lazy(() => import('./pages/Approval/Designerpayout'));
const PayoutPolicy = lazy(() => import('./pages/Approval/PayoutPolicy'));
const CommissionDisclosure = lazy(() => import('./pages/Approval/CommissionDisclosure'));
const BecomePartner = lazy(() => import('./pages/Approval/BecomePartner'));
const Workasfreelancer = lazy(() => import('./pages/Approval/Workasfreelancer'));
const Collaboratewithus = lazy(() => import('./pages/Approval/Collaboratewithus'));

const PRIVATE = /^\/(admin|admin-info|customer|designer|login|register|forgot-password|reset-password)(\/|$)|^\/decor-store\/(cart|checkout|order-success)/;
const FALLBACK = { title: 'Somyalaya', description: 'Luxury Interior Design' };
const PageLoader = () => <div className="min-h-screen" role="status" aria-label="Loading page" />;

const AppContent = () => {
  const location = useLocation();
  const path = location.pathname.toLowerCase();

  const cleanPath = path.replace(/(.)\/+$/, '$1');
  useHead({ ...(ROUTE_SEO[cleanPath] || FALLBACK), noIndex: PRIVATE.test(cleanPath) }, 0);

  const isAdminPage = path.startsWith('/admin/');
  const isCustomerPage = path.startsWith('/customer/');
  const isDesignerPage = path.startsWith('/designer/');
  const isDiscoverPage = path === '/discover';

  const hideLayout = isAdminPage || isCustomerPage || isDesignerPage;
  const hideFooter = hideLayout || isDiscoverPage;

  return (
    <>

      {/* Site-wide Organization + LocalBusiness JSON-LD (schema only, no title/meta).
          WebSite + SearchAction is emitted only on the homepage — it's a
          site-level entity, so repeating it on every route just duplicates
          the same object for no benefit. */}
      <SEO organization localBusiness website={path === '/'} schemaOnly />

      {!hideLayout && <Navbar />}

      <main>
      <Suspense fallback={<PageLoader />}>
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
        
        <Route path="/interior-designers" element={<CityDesigners />} />
        <Route path="/interior-designers/:city" element={<CityDesigners />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />
        <Route path="/ideas" element={<Ideas />} />
        <Route path="/regional" element={<RegionalGallery />} />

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
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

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
      </Suspense>
      </main>

      {!hideFooter && <Footer />}
    </>
  );
};

export default function App() {
  const dispatch = useDispatch();
  const { token, user, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(loadUser());
    }
  }, [token, dispatch]);

  // Cart and checkout redirect guests, so they must know who the visitor is first.
  if (token && !user && loading && /^\/decor-store\/(cart|checkout)/i.test(window.location.pathname)) {
    return <div className="min-h-screen" role="status" aria-label="Loading page" />;
  }

  return <AppContent />;
}