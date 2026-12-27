const mongoose = require("mongoose");

// Each size a rug/product is sold in has its own price + stock
const sizeVariantSchema = new mongoose.Schema(
  {
    size: { type: String, required: true, trim: true }, // e.g. "4x6ft"
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, default: 0, min: 0 },
    stock: { type: Number, default: 0, min: 0 }
  },
  { _id: false }
);

// Optional add-ons like "Stain Resistant Coating"
const additionalOptionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    description: {
      type: String,
      trim: true,
      default: ""
    },
    category: {
      type: String,
      trim: true,
      default: "General"
    },

    // 🆕 SIZE-WISE VARIANT PRICING (replaces flat price/discountPrice/stock/size)
    sizes: {
      type: [sizeVariantSchema],
      validate: {
        validator: arr => Array.isArray(arr) && arr.length > 0,
        message: "Product must have at least one size variant with a price"
      }
    },

    // 🆕 ADD-ON OPTIONS (e.g. Stain Resistant Coating)
    additionalOptions: {
      type: [additionalOptionSchema],
      default: []
    },

    // Cached for cheap sort/filter without aggregation (kept in sync via pre-save hook below)
    startingPrice: {
      type: Number,
      default: 0,
      index: true
    },

    images: [
      {
        type: String
      }
    ],
    isActive: {
      type: Boolean,
      default: true
    },
    isFeatured: {
      type: Boolean,
      default: false
    },

    // FILTER ATTRIBUTES
    style: {
      type: String,
      trim: true,
      index: true
    },
    room: [
      {
        type: String,
        trim: true
      }
    ],
    construction: {
      type: String,
      trim: true
    },
    material: {
      type: String,
      trim: true
    },
    areaRug: {
      type: Boolean,
      default: false,
      index: true
    },

    // 🆕 EXTRA SPECS (shown in Product Specifications panel)
    weaving: {
      type: String,
      trim: true // e.g. "Hand Knotted", "Hand Tufted", "Machine Made"
    },
    texture: {
      type: String,
      trim: true // e.g. "Soft"
    },
    pileThickness: {
      type: String,
      trim: true // e.g. "10/12mm"
    },
    pricePerSqft: {
      type: Number,
      default: 0,
      min: 0
    },
    isHandmade: {
      type: Boolean,
      default: true
    },
    isSustainable: {
      type: Boolean,
      default: false
    },

    // 🆕 ACCORDION CONTENT SECTIONS
    careInstructions: {
      type: String,
      trim: true,
      default: ""
    },
    shippingDetails: {
      type: String,
      trim: true,
      default: ""
    },
    additionalInfo: {
      type: String,
      trim: true,
      default: ""
    },

    ratingsAverage: {
      type: Number,
      default: 0
    },
    ratingsCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Keep startingPrice in sync so we can sort/filter by it directly in queries
// 🛠️ FIX: this was written as a callback-style hook — function (next) { ...; next(); }
// Mongoose 9 removed callback support for pre() hooks entirely (they must now be
// plain/async functions that just return), so mongoose never passes a `next`
// argument in anymore. Calling next() therefore threw "next is not a function"
// on EVERY save/update, since this hook runs on every .save() call.
productSchema.pre("save", function () {
  if (this.sizes && this.sizes.length > 0) {
    const effectivePrices = this.sizes.map(s =>
      s.discountPrice > 0 && s.discountPrice < s.price ? s.discountPrice : s.price
    );
    this.startingPrice = Math.min(...effectivePrices);
  } else {
    this.startingPrice = 0;
  }
});

productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ isActive: 1, category: 1, startingPrice: 1 });
productSchema.index({ isActive: 1, isFeatured: -1, createdAt: -1 });
module.exports = mongoose.model("Product", productSchema);