# Somyalaya

A full-stack interior design platform with separate `client/` (React + Vite) and `server/` (Node.js + Express) directories, plus local database support.

---

## 📁 Project Structure

```
Somyalaya/
├── client/                        # Frontend — React + Vite + Tailwind
│   ├── public/                    # Static assets (favicons, icons)
│   ├── src/
│   │   ├── api/
│   │   │   ├── authApi.js         # Auth endpoint wrappers
│   │   │   └── axios.js           # Central Axios instance with interceptors
│   │   ├── assets/                # Images, SVGs, static media
│   │   ├── components/
│   │   │   ├── common/            # Shared UI (Buttons, Inputs, Spinners)
│   │   │   └── public/            # Publicly accessible components
│   │   ├── hooks/
│   │   │   └── useSocket.js       # Socket.IO connection hook
│   │   ├── layouts/
│   │   │   ├── CustomerLayout.jsx
│   │   │   └── DesignerLayout.jsx
│   │   ├── pages/
│   │   │   ├── admin/             # Admin panel views
│   │   │   ├── Approval/          # Approval workflow pages
│   │   │   ├── auth/              # Login, Register, Forgot Password
│   │   │   ├── customer/          # Customer dashboard views
│   │   │   ├── designer/          # Designer dashboard views
│   │   │   ├── Portfolio/         # Portfolio showcase pages
│   │   │   └── public/            # Home, Contact, About, Landing pages
│   │   ├── redux/
│   │   │   ├── authSlice.js       # Auth state & actions
│   │   │   └── store.js           # Central Redux store
│   │   ├── routes/
│   │   │   ├── AdminRoutes.jsx
│   │   │   ├── CustomerRoutes.jsx
│   │   │   ├── DesignerRoutes.jsx
│   │   │   └── ProtectedRoute.jsx # Auth guard wrapper
│   │   ├── services/
│   │   │   └── unsplashService.js # Unsplash API helper
│   │   ├── App.jsx                # Root component & core routes
│   │   ├── index              # Tailwind directives & global styles
│   │   └── main.jsx               # React entry point
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── vite.config.js
│
├── server/                        # Backend — Node.js + Express + MongoDB
│   ├── config/
│   │   ├── cloudinary.js          # Cloudinary media storage setup
│   │   └── db.js                  # MongoDB connection via Mongoose
│   ├── controllers/
│   │   ├── admin/
│   │   │   ├── adminController.js
│   │   │   ├── blueprintController.js
│   │   │   ├── categoryContentController.js
│   │   │   └── materialController.js
│   │   ├── customer/
│   │   │   ├── adminController.js
│   │   │   └── customerController.js
│   │   ├── designer/
│   │   │   └── designerController.js
│   │   ├── shared/
│   │   │   ├── authController.js
│   │   │   ├── cityServicecontroller.js
│   │   │   ├── contactController.js
│   │   │   ├── DiscoverController.js
│   │   │   ├── leadGenerationController.js
│   │   │   └── projectController.js
│   │   └── wallet/
│   │       └── walletController.js
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification & role-based access
│   │   └── uploadMiddleware.js    # File upload validation (Multer)
│   ├── models/
│   │   ├── admin/
│   │   │   ├── Blueprint.js
│   │   │   ├── CategoryContent.js
│   │   │   └── Material.js
│   │   ├── customer/
│   │   │   ├── Invoice.js
│   │   │   ├── QuoteRequest.js
│   │   │   └── Wallet/
│   │   ├── designer/
│   │   │   └── Quotation.js
│   │   └── shared/
│   │       ├── Appointment.js
│   │       ├── CityService.model.js
│   │       ├── Contact.js
│   │       ├── Discovermodels.js
│   │       ├── LeadGeneration.js
│   │       ├── Message.js
│   │       ├── Payment.js
│   │       ├── Project.js
│   │       └── User.js
│   ├── routes/
│   │   ├── index.js               # Master router — maps all /api endpoints
│   │   ├── upload.routes.js       # File upload endpoints
│   │   ├── admin/
│   │   │   ├── admin.quoteRequests.js
│   │   │   ├── adminPortfolioRoutes.js
│   │   │   ├── adminRoutes.js
│   │   │   ├── appointmentRoutes.js
│   │   │   ├── blueprintRoutes.js
│   │   │   ├── categoryContentRoutes.js
│   │   │   ├── discoverAdminRoutes.js
│   │   │   ├── InvoiceRoutes.js
│   │   │   └── materialRoutes.js
│   │   ├── customer/
│   │   │   ├── appointmentRoutes.js
│   │   │   └── ...
│   │   ├── designer/
│   │   └── shared/
│   ├── uploads/                   # Temporary local file storage
│   ├── utils/
│   │   ├── fileHelper.js
│   │   └── notify.js
│   ├── app.js                     # Express app init & middleware mounting
│   ├── eslint.config.mjs
│   └── package.json
│
└── README.md
```

---

## 🌐 API Architecture

All APIs are mounted under `/api` in `server/app.js` and routed through `server/routes/index.js`.

> Total Express route definitions in `server/routes/`: **160**

### Route Map

| Module | Endpoint | Route File | Access |
|---|---|---|---|
| **Auth** | `/api/auth` | `shared/authRoutes.js` | Public / Protected |
| **Customer** | `/api/customer` | `customer/customerRoutes.js` | Protected (User) |
| | `/api/customer/appointments` | `customer/appointmentRoutes.js` | Protected (User) |
| | `/api/customer/invoices` | `customer/InvoiceRoutes.js` | Protected (User) |
| | `/api/customer/wallet` | `customer/wallet/wallet.js` | Protected (User) |
| **Designer** | `/api/designer` | `designer/designerRoutes.js` | Protected (Staff) |
| | `/api/designer/wallet` | `designer/walletRoutes.js` | Protected (Staff) |
| **Public** | `/api/public/designers` | `designer/publicDesignerRoutes.js` | Public |
| | `/api/public/portfolio` | `designer/publicPortfolio.js` | Public |
| | `/api/public/portfolio-faqs` | `designer/Publicportfoliofaqs.js` | Public |
| **Admin** | `/api/admin` | `admin/adminRoutes.js` | Protected (Admin) |
| | `/api/admin/invoices` | `admin/InvoiceRoutes.js` | Protected (Admin) |
| | `/api/admin/appointments` | `admin/appointmentRoutes.js` | Protected (Admin) |
| | `/api/admin/quote-requests` | `admin/admin.quoteRequests.js` | Protected (Admin) |
| | `/api/admin/portfolio` | `admin/adminPortfolioRoutes.js` | Protected (Admin) |
| **Inventory** | `/api/blueprints` | `admin/blueprintRoutes.js` | Public / Admin |
| | `/api/materials` | `admin/materialRoutes.js` | Public / Admin |
| | `/api/category-content` | `admin/categoryContentRoutes.js` | Public / Admin |
| **Shared** | `/api/city-services` | `shared/Cityserviceroutes.js` | Public |
| | `/api/discover` | `shared/discoverRoutes.js` | Public |
| **Shared** | `/api/leads` | `shared/leadGenerationRoutes.js` | Protected (User) |
| | `/api/contact` | `shared/contactRoutes.js` | Public |
| | `/api/projects` | `shared/projectRoutes.js` | Protected |
| **Utilities** | `/api/upload` | `upload.routes.js` | Protected |
| | `/api/unsplash` | `shared/unsplashRoutes.js` | Protected |

---

## 🔧 Client-Side API Setup

### Axios Instance — `client/src/api/axios.js`

```js
import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export default axiosInstance;
```

### Auth API Helpers — `client/src/api/authApi.js`

| Function | Method | Endpoint |
|---|---|---|
| `registerApi(data)` | `POST` | `/api/auth/register` |
| `loginApi(data)` | `POST` | `/api/auth/login` |
| `getMeApi()` | `GET` | `/api/auth/me` |
| `updateProfileApi(data)` | `PUT` | `/api/auth/profile` |

---

<<<<<<< HEAD
## 🛍️ Decor Store (Custom E-commerce Section)

A full e-commerce module added on top of the platform — product catalog, cart, checkout with Razorpay payment, order tracking, and an admin panel to manage products & orders.

### Backend

| Layer | File |
|---|---|
| Models | `server/models/shared/productModel.js`, `cartModel.js`, `orderModel.js` |
| Admin Controllers | `server/controllers/admin/productController.js`, `orderController.js` |
| Public Controller | `server/controllers/shared/productController.js` |
| Customer Controllers | `server/controllers/customer/cartController.js`, `orderController.js` |
| Admin Routes | `/api/admin/products`, `/api/admin/orders` |
| Public Routes | `/api/products`, `/api/products/categories`, `/api/products/:slug` |
| Customer Routes | `/api/customer/cart/*`, `/api/customer/orders/*` (Razorpay checkout, verify, order history) |

### Frontend

| Page | Path |
|---|---|
| Store listing | `/decor-store` — `client/src/pages/public/DecorStore/DecorStore.jsx` |
| Product detail | `/decor-store/:slug` — `ProductDetail.jsx` |
| Cart | `/decor-store/cart` — `Cart.jsx` |
| Checkout (Razorpay) | `/decor-store/checkout` — `Checkout.jsx` |
| Order success | `/decor-store/order-success` — `OrderSuccess.jsx` |
| Customer order history | `/customer/orders` — `client/src/pages/customer/Orders/MyOrders.jsx` |
| Admin product CRUD | Admin panel → "🛋️ Decor Store Products" — `client/src/pages/admin/products/AdminProducts.jsx` |
| Admin order management | Admin panel → "🛍️ Decor Store Orders" — `client/src/pages/admin/products/AdminOrders.jsx` |

"Decor Store" link is added to the main navbar (`client/src/components/common/Navbar.jsx`) along with a live cart-count icon.

Cart is stored per logged-in customer in MongoDB. Guests are redirected to `/login` when trying to add a product. Checkout reuses the platform's existing Razorpay integration (same pattern as invoice payments) — set `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` in `server/.env` and `VITE_RAZORPAY_KEY_ID` in `client/.env` (already present as placeholders).

=======
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
## 📝 Notes

- Root `README.md` is the monorepo entry point — for deeper docs, refer to `client/README.md` and individual server files.
- Many frontend pages use direct `fetch` or `axios` calls alongside the centralized `axiosInstance`.
- Admin credentials: `admin@goyatri.com`
