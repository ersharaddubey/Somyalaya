const paginate = require("../../utils/paginate");
const escapeRegex = v => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const Product = require("../../models/shared/productModel");

const getPublicProducts = async (req, res) => {
  try {
    const { category, search, sort, minPrice, maxPrice } = req.query;
    const query = { isActive: true };
    if (category && category !== "ALL") query.category = category;
    if (typeof search === "string" && search) query.name = { $regex: escapeRegex(search.slice(0, 100)), $options: "i" };
    if (minPrice || maxPrice) {
      query.startingPrice = {};
      if (minPrice) query.startingPrice.$gte = Number(minPrice);
      if (maxPrice) query.startingPrice.$lte = Number(maxPrice);
    }
    for (const key of ["style", "construction", "material", "weaving", "texture", "pileThickness", "room"]) {
      const value = req.query[key];
      if (typeof value === "string" && value) query[key] = { $in: value.split(",").map(v => v.trim()) };
    }
    if (req.query.areaRug === "true") query.areaRug = true;
    let sortOption = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { startingPrice: 1 };
    if (sort === "price_desc") sortOption = { startingPrice: -1 };
    if (sort === "featured") sortOption = { isFeatured: -1, createdAt: -1 };

    const products = await paginate(req, res, Product.find(query).sort({ ...sortOption, _id: 1 }));
    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const FACETS = ["style", "construction", "material", "weaving", "texture", "pileThickness", "room"];
const getPublicFacets = async (req, res) => {
  try {
    const values = await Promise.all(FACETS.map(f => Product.distinct(f, { isActive: true })));
    const data = Object.fromEntries(FACETS.map((f, i) => [f, values[i].filter(Boolean).sort()]));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPublicCategories = async (req, res) => {
  try {
    const categories = await Product.distinct("category", { isActive: true });
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product nahi mila" });
    }
    const related = await Product.find({
      category: product.category,
      isActive: true,
      _id: { $ne: product._id }
    }).limit(4);
    res.json({ success: true, data: product, related });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPublicProducts,
  getPublicFacets,
  getPublicCategories,
  getProductBySlug
};
