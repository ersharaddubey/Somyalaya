const express = require("express");
const router = express.Router();
const { getPublicProducts, getPublicCategories, getProductBySlug } = require("../../controllers/shared/productController");

router.get("/", getPublicProducts);
router.get("/categories", getPublicCategories);
router.get("/:slug", getProductBySlug);

module.exports = router;
