const express = require("express");
const router = express.Router();
router.use(require('../../middleware/cacheMiddleware').publicCache(60));
const { getPublicProducts, getPublicCategories,
  getPublicFacets, getProductBySlug } = require("../../controllers/shared/productController");

router.get("/", getPublicProducts);
router.get("/facets", getPublicFacets);
router.get("/categories", getPublicCategories);
router.get("/:slug", getProductBySlug);

module.exports = router;
