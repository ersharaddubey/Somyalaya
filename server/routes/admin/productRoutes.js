const paginate = require('../../utils/paginate');
const express = require("express");
const router = express.Router();
const { protect, isAdmin } = require("../../middleware/authMiddleware");
const os = require("os");
const { fileUrl } = require("../../utils/fileHelper");
const escapeRegex = v => String(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
router.use(protect, isAdmin);
const multer = require("multer");
const fs = require("fs");
const csv = require("csv-parser");
const upload = require("../../middleware/uploadMiddleware");

// Custom error handling wrapper for standard uploads (Images/Files)
const uploadAny = (req, res, next) => {
  upload.any()(req, res, err => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({ success: false, message: "Image 5MB se badi nahi honi chahiye" });
        }
        return res.status(400).json({ success: false, message: err.message });
      }
      return res.status(400).json({ success: false, message: err.message || "File upload failed" });
    }
    next();
  });
};

// 🆕 Naya Dedicated Multer Setup sirf CSV Bulk Import ke liye (Bypasses Image Restrictions)
const csvStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, os.tmpdir()),
  filename: (req, file, cb) => {
    cb(null, `bulk-${Date.now()}.csv`);
  }
});

const csvFilter = (req, file, cb) => {
  if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
    cb(null, true);
  } else {
    cb(new Error("Bhai, yahan sirf CSV file hi allowed hai!"), false);
  }
};

const uploadCSV = (req, res, next) => {
  multer({ storage: csvStorage, fileFilter: csvFilter }).single("file")(req, res, err => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

let Product;
try {
  Product = require("../../models/shared/productModel");
} catch (e) {
  console.error("❌ MODEL LOADING CRITICAL ERROR:", e.message);
}

const parseIfString = (val, fallback) => {
  if (val === undefined || val === null || val === "") return fallback;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }
  return val;
};

const toBool = val => val === "true" || val === true || val === "1" || val === 1;

// ==========================================
// 🌟 DYNAMIC FILTER PATTERN MATCHING CONTROLLER
// ==========================================
const getAdminProducts = async (req, res) => {
  try {
    if (!Product) return res.status(500).json({ success: false, message: "Database Product model missing." });

    const { search, category, sort, style, room, construction, material, size, areaRug } = req.query;
    const query = {};

    if (search && search.trim() !== '') {
      query.name = { $regex: escapeRegex(search.trim()), $options: "i" };
    }

    if (category && category !== 'ALL') {
      query.category = { $regex: new RegExp(`^${escapeRegex(category.trim())}$`, 'i') };
    }

    const arrayFilters = { style, construction, material };
    Object.keys(arrayFilters).forEach(key => {
      if (arrayFilters[key] && arrayFilters[key].trim() !== '') {
        const values = arrayFilters[key].split(',').map(v => v.trim());
        query[key] = { $in: values.map(v => new RegExp(`^${escapeRegex(v)}$`, 'i')) };
      }
    });
    if (room && room.trim() !== '') {
      query.room = { $in: room.split(',').map(v => v.trim()) };
    }
    if (size && size.trim() !== '') {
      query['sizes.size'] = { $in: size.split(',').map(v => v.trim()) };
    }

    if (areaRug === 'true') {
      query.areaRug = true;
    }

    let sortOptions = { createdAt: -1 };
    if (sort === 'price_asc') sortOptions = { startingPrice: 1 };
    else if (sort === 'price_desc') sortOptions = { startingPrice: -1 };

    console.log("🔍 [TRIGGERED FILTER QUERY METRIC]:", JSON.stringify(query));

    const products = await paginate(req, res, Product.find(query).sort(sortOptions));
    return res.json({ success: true, data: products || [] });
  } catch (error) {
    console.error("❌ Filter Retrieval Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const buildPayloadFromBody = body => {
  const payload = {};

  if (body.name !== undefined) payload.name = String(body.name).trim();
  if (body.category !== undefined) payload.category = String(body.category).trim();
  if (body.description !== undefined) payload.description = String(body.description).trim();
  if (body.style !== undefined) payload.style = String(body.style).trim();
  if (body.construction !== undefined) payload.construction = String(body.construction).trim();
  if (body.material !== undefined) payload.material = String(body.material).trim();
  if (body.weaving !== undefined) payload.weaving = String(body.weaving).trim();
  if (body.texture !== undefined) payload.texture = String(body.texture).trim();
  if (body.pileThickness !== undefined) payload.pileThickness = String(body.pileThickness).trim();
  if (body.careInstructions !== undefined) payload.careInstructions = String(body.careInstructions).trim();
  if (body.shippingDetails !== undefined) payload.shippingDetails = String(body.shippingDetails).trim();
  if (body.additionalInfo !== undefined) payload.additionalInfo = String(body.additionalInfo).trim();

  if (body.pricePerSqft !== undefined) payload.pricePerSqft = Number(body.pricePerSqft) || 0;

  if (body.isActive !== undefined) payload.isActive = toBool(body.isActive);
  if (body.isFeatured !== undefined) payload.isFeatured = toBool(body.isFeatured);
  if (body.areaRug !== undefined) payload.areaRug = toBool(body.areaRug);
  if (body.isHandmade !== undefined) payload.isHandmade = toBool(body.isHandmade);
  if (body.isSustainable !== undefined) payload.isSustainable = toBool(body.isSustainable);

  const sizes = parseIfString(body.sizes, undefined);
  if (sizes !== undefined) {
    payload.sizes = (Array.isArray(sizes) ? sizes : [])
      .filter(s => s && s.size && s.price !== undefined && s.price !== '')
      .map(s => ({
        size: String(s.size).trim(),
        price: Number(s.price) || 0,
        discountPrice: Number(s.discountPrice) || 0,
        stock: Number(s.stock) || 0
      }));
  }

  const additionalOptions = parseIfString(body.additionalOptions, undefined);
  if (additionalOptions !== undefined) {
    payload.additionalOptions = (Array.isArray(additionalOptions) ? additionalOptions : [])
      .filter(o => o && o.name && o.price !== undefined && o.price !== '')
      .map(o => ({ name: String(o.name).trim(), price: Number(o.price) || 0 }));
  }

  const room = parseIfString(body.room, undefined);
  if (room !== undefined) {
    payload.room = Array.isArray(room) ? room : String(room).split(',').map(r => r.trim()).filter(Boolean);
  }

  return payload;
};

// ============================================================================
// 🌟 BULK IMPORT CSV CONTROLLER (FIXED FOR IN-MEMORY BATCH AGGREGATION & SLUG ENGINE)
// ============================================================================
const bulkImportProducts = async (req, res) => {
  try {
    if (!Product) return res.status(500).json({ success: false, message: "Database Product model missing." });
    
    const uploadedFile = req.file;
    if (!uploadedFile) {
      return res.status(400).json({ success: false, message: "Bhai, CSV file upload karna zaroori hai" });
    }

    // Map to aggregate sizes for products with the same name/slug dynamically inside the file
    const productMap = new Map();
    const filePath = uploadedFile.path;

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        const rawName = row.name || row.Name || '';
        if (!rawName.trim()) return;

        const nameKey = rawName.trim();
        
        // Base slug structure generation
        const baseSlug = String(nameKey)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '');

        const priceVal = Number(row.price || row.Price || 0);
        const stockVal = Number(row.stock || row.Stock || 0);

        const currentSizeObj = {
          size: (row.size || row.Size || "Standard").trim(),
          price: priceVal,
          discountPrice: Number(row.discountPrice || row.DiscountPrice || 0),
          stock: stockVal
        };

        // Checking if product name already processed in this batch to push size instead of duplicate document
        if (productMap.has(baseSlug)) {
          const existingProduct = productMap.get(baseSlug);
          existingProduct.sizes.push(currentSizeObj);
        } else {
          productMap.set(baseSlug, {
            name: nameKey,
            baseSlug: baseSlug, // Keep track of base structure
            category: (row.category || row.Category || 'Carpets').trim(),
            description: (row.description || row.Description || '').trim(),
            sizes: [currentSizeObj],
            style: (row.style || row.Style || 'Classic').trim(),
            construction: (row.construction || row.Construction || 'Handmade').trim(),
            material: (row.material || row.Material || 'Wool').trim(),
            weaving: (row.weaving || row.Weaving || 'Hand Knotted').trim(),
            texture: (row.texture || row.Texture || 'Soft').trim(),
            pileThickness: (row.pileThickness || row.PileThickness || '10mm').trim(),
            pricePerSqft: Number(row.pricePerSqft || row.PricePerSqft || 0),
            isActive: true,
            isFeatured: false,
            areaRug: false,
            isHandmade: true,
            isSustainable: false,
            images: [],
            room: row.room ? String(row.room).split(',').map(r => r.trim()).filter(Boolean) : []
          });
        }
      })
      .on('end', async () => {
        try {
          const uniqueProductsInBatch = Array.from(productMap.values());

          if (uniqueProductsInBatch.length === 0) {
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            return res.status(400).json({ success: false, message: "CSV file khali hai ya parsing galat hai." });
          }

          // Fetch only matched slugs via regex patterns or pull broad index limits for tracking duplicates
          const batchBaseSlugs = uniqueProductsInBatch.map(p => p.baseSlug);
          
          // Optimized DB query matching current incoming inventory
          const existingProducts = await Product.find(
            { slug: { $regex: new RegExp(`^(${batchBaseSlugs.join('|')})`, 'i') } },
            { slug: 1 }
          ).lean();

          const dbSlugsSet = new Set(existingProducts.map(p => p.slug));
          const finalInsertBatch = [];

          for (let p of uniqueProductsInBatch) {
            let uniqueSlug = p.baseSlug;
            let counter = 1;

            // Strict protection check over both DB layer bounds and localized indices map
            while (dbSlugsSet.has(uniqueSlug)) {
              uniqueSlug = `${p.baseSlug}-${counter++}`;
            }

            // Lock slug references explicitly inside set pointers
            dbSlugsSet.add(uniqueSlug);

            // Structure cleanup injection properties array
            finalInsertBatch.push({
              name: p.name,
              slug: uniqueSlug,
              category: p.category,
              description: p.description,
              sizes: p.sizes,
              style: p.style,
              construction: p.construction,
              material: p.material,
              weaving: p.weaving,
              texture: p.texture,
              pileThickness: p.pileThickness,
              pricePerSqft: p.pricePerSqft,
              isActive: p.isActive,
              isFeatured: p.isFeatured,
              areaRug: p.areaRug,
              isHandmade: p.isHandmade,
              isSustainable: p.isSustainable,
              images: p.images,
              room: p.room
            });
          }

          // Safe insert operations architecture allocation map array controls execution
          const imported = await Product.insertMany(finalInsertBatch, { ordered: false });
          
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

          return res.status(201).json({
            success: true,
            message: `Bhai, ${imported.length} unique products successfully import ho gaye hain!`
          });

        } catch (dbErr) {
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
          
          if (dbErr.code === 11000 || dbErr.name === 'MongoBulkWriteError') {
            const successInsertedCount = dbErr.result?.result?.nInserted || dbErr.result?.nInserted || 0;
            return res.status(201).json({
              success: true,
              message: `Bulk import partial success! Pehle se maujood index matching data skip kiya gaya, total ${successInsertedCount} products insert ho chuke hain.`
            });
          }

          console.error("❌ MONGODB INSERTION DETAILED ERROR:", dbErr);
          return res.status(500).json({ 
            success: false, 
            message: "DB Error during insertion", 
            error: dbErr.message 
          });
        }
      });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    if (!Product) return res.status(500).json({ success: false, message: "Database Product model missing." });
    const finalPayload = buildPayloadFromBody(req.body);

    if (!finalPayload.name) {
      return res.status(400).json({ success: false, message: "Product name zaroori hai" });
    }
    if (!finalPayload.sizes || finalPayload.sizes.length === 0) {
      return res.status(400).json({ success: false, message: "Kam se kam ek size aur price dena zaroori hai" });
    }

    finalPayload.slug = String(finalPayload.name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    let uniqueSlug = finalPayload.slug;
    let counter = 1;
    while (await Product.findOne({ slug: uniqueSlug })) {
      uniqueSlug = `${finalPayload.slug}-${counter++}`;
    }
    finalPayload.slug = uniqueSlug;

    if (finalPayload.isActive === undefined) finalPayload.isActive = true;
    if (finalPayload.isFeatured === undefined) finalPayload.isFeatured = false;
    if (finalPayload.areaRug === undefined) finalPayload.areaRug = false;
    if (finalPayload.isHandmade === undefined) finalPayload.isHandmade = true;
    if (finalPayload.isSustainable === undefined) finalPayload.isSustainable = false;

    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      finalPayload.images = req.files.map(fileUrl);
    }

    const product = new Product(finalPayload);
    await product.save();
    return res.status(201).json({ success: true, data: product });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    if (!Product) return res.status(500).json({ success: false, message: "Product model missing." });
    const { id } = req.params;

    const existingProduct = await Product.findById(id);
    if (!existingProduct) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const finalPayload = buildPayloadFromBody(req.body);

    if (finalPayload.sizes !== undefined && finalPayload.sizes.length === 0) {
      return res.status(400).json({ success: false, message: "Kam se kam ek size aur price dena zaroori hai" });
    }

    if (finalPayload.name) {
      const newSlug = String(finalPayload.name)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      if (newSlug !== existingProduct.slug) {
        let uniqueSlug = newSlug;
        let counter = 1;
        while (await Product.findOne({ slug: uniqueSlug, _id: { $ne: id } })) {
          uniqueSlug = `${newSlug}-${counter++}`;
        }
        finalPayload.slug = uniqueSlug;
      }
    }

    let currentImages = existingProduct.images || [];
    const removeImages = req.body.removeImages;
    if (removeImages) {
      const toRemove = Array.isArray(removeImages) ? removeImages : [removeImages];
      currentImages = currentImages.filter(img => !toRemove.includes(img));
    }
    if (req.files && req.files.length > 0) {
      currentImages = [...currentImages, ...req.files.map(fileUrl)];
    }
    finalPayload.images = currentImages;

    Object.assign(existingProduct, finalPayload);
    await existingProduct.save();
    return res.json({ success: true, data: existingProduct });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    if (!Product) return res.status(500).json({ success: false, message: "Product model missing." });
    const { id } = req.params;
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    return res.json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const BULK_ALLOWED_FIELDS = [
  'category', 'description', 'style', 'construction', 'material',
  'weaving', 'texture', 'pileThickness', 'pricePerSqft', 'room',
  'careInstructions', 'shippingDetails', 'additionalInfo',
  'isActive', 'isFeatured', 'areaRug', 'isHandmade', 'isSustainable'
];
const BULK_BOOLEAN_FIELDS = ['isActive', 'isFeatured', 'areaRug', 'isHandmade', 'isSustainable'];
const BULK_NUMBER_FIELDS = ['pricePerSqft'];

const bulkUpdateProducts = async (req, res) => {
  try {
    if (!Product) return res.status(500).json({ success: false, message: "Product model missing." });
    const { productIds, field, value, discountPercent } = req.body;

    if (!Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({ success: false, message: "productIds array required" });
    }

    if (discountPercent !== undefined && discountPercent !== '') {
      const pct = Number(discountPercent);
      if (isNaN(pct) || pct < 0 || pct > 100) {
        return res.status(400).json({ success: false, message: "discountPercent 0-100 ke beech hona chahiye" });
      }

      const products = await Product.find({ _id: { $in: productIds } });
      const bulkOps = products.map(p => {
        const updatedSizes = p.sizes.map(s => ({
          size: s.size,
          price: s.price,
          stock: s.stock,
          discountPrice: s.price ? Math.round(s.price - (s.price * pct) / 100) : s.discountPrice
        }));
        return {
          updateOne: {
            filter: { _id: p._id },
            update: { $set: { sizes: updatedSizes } }
          }
        };
      });

      if (bulkOps.length > 0) await Product.bulkWrite(bulkOps);
      return res.json({ success: true, message: `${bulkOps.length} products discount updated`, modifiedCount: bulkOps.length });
    }

    if (!field) {
      return res.status(400).json({ success: false, message: "field required" });
    }
    if (!BULK_ALLOWED_FIELDS.includes(field)) {
      return res.status(400).json({ success: false, message: `field '${field}' bulk update allowed nahi hai` });
    }

    let finalValue = value;
    if (BULK_BOOLEAN_FIELDS.includes(field)) {
      finalValue = toBool(value);
    } else if (BULK_NUMBER_FIELDS.includes(field)) {
      finalValue = Number(value) || 0;
    } else if (field === 'room') {
      finalValue = Array.isArray(value) ? value : String(value).split(',').map(r => r.trim()).filter(Boolean);
    } else {
      finalValue = String(value ?? '').trim();
    }

    const result = await Product.updateMany(
      { _id: { $in: productIds } },
      { $set: { [field]: finalValue } }
    );

    return res.json({ success: true, message: `${result.modifiedCount} products updated`, modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error("❌ Bulk Update Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAdminProductById = async (req, res) => {
  try {
    if (!Product) return res.status(500).json({ success: false, message: "Database Product model missing." });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    return res.json({ success: true, data: product });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// ROUTE MAPPINGS
// ==========================================
router.get("/", getAdminProducts);
router.patch("/bulk-update", bulkUpdateProducts);

// ✅ Dynamic uploadCSV replacement to safely isolate file validations
router.post("/bulk-import", uploadCSV, bulkImportProducts);

router.get("/:id", getAdminProductById);
router.post("/", uploadAny, createProduct);
router.put("/:id", uploadAny, updateProduct);
router.delete("/:id", deleteProduct);

module.exports = router;