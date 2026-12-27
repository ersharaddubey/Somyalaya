const router = require('express').Router();
router.use('/admin/invoices', require('./admin/invoiceRoutes'));
router.use('/admin/appointments', require('./admin/appointmentRoutes'));
router.use('/admin/quote-requests', require('./admin/quoteRequestRoutes'));
router.use('/admin/discover', require('./admin/discoverAdminRoutes'));
router.use('/admin/images', require('./admin/imageCatalogRoutes'));
router.use('/admin', require('./admin/adminRoutes'));
router.use('/public/designers', require('./designer/publicDesignerRoutes'));
router.use('/auth', require('./shared/authRoutes'));
router.use('/blueprints', require('./admin/blueprintRoutes'));
router.use('/materials', require('./admin/materialRoutes'));
router.use('/category-content', require('./admin/categoryContentRoutes'));
router.use('/leads', require('./shared/leadGenerationRoutes'));
router.use('/contact', require('./shared/contactRoutes'));
router.use('/customer', require('./customer/invoiceRoutes'));
router.use('/customer/appointments', require('./customer/appointmentRoutes'));
router.use('/customer', require('./customer/customerRoutes'));
router.use('/designer', require('./designer/designerRoutes'));
router.use('/projects', require('./shared/projectRoutes'));
router.use('/discover', require('./shared/discoverRoutes'));
router.use('/customer/wallet', require('./customer/wallet/walletRoutes'));
router.use('/designer/wallet', require('./designer/walletRoutes'));
router.use('/admin/portfolio', require('./admin/adminPortfolioRoutes'));
router.use('/public/portfolio-faqs', require('./designer/publicPortfolioFaqRoutes'));
router.use('/unsplash', require('./shared/unsplashRoutes'));

// Decor Store (Custom E-commerce Section)
router.use('/admin/products', require('./admin/productRoutes'));
router.use('/admin/orders', require('./admin/orderRoutes'));
router.use('/products', require('./shared/productRoutes'));
router.use('/customer/cart', require('./customer/cartRoutes'));
router.use('/customer/orders', require('./customer/orderRoutes'));

router.use('/growth', require('./designer/growthRoutes'));

module.exports = router;
