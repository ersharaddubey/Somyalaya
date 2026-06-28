const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    city: { type: String, default: "" },

    state: { type: String, default: "" },
    country: { type: String, default: "India" },

    profileImage: { type: String, default: "" },
    role: { type: String, enum: ["customer", "designer", "admin"], default: "customer" },
    isActive: { type: Boolean, default: true },
    profileImageId: { type: String, default: "" },
    coverImage: { type: String, default: "" },    
    coverImageId: { type: String, default: "" },   

    headline: { type: String, default: "" },
    bio: { type: String, default: "" },
    experience: { type: String, default: "" },
    skills: [{ type: String }],

    signatureStyle: { type: String, default: "" },
    specialization: { type: String, default: "" },

    socials: { type: Map, of: String, default: {} },

    myReferralCode: { type: String, unique: true, sparse: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    portfolio: [
      {
        title:       { type: String, default: "" },
        description: { type: String, default: "" },
        galleryUrls: [{ type: String }],
        category:    { type: String, default: "" },
        subCategory: { type: String, default: "" },
        services:    { type: String, default: "" },
        isFeatured:  { type: Boolean, default: false },
        faqs: [
          {
            question:   { type: String, default: "" },
            answer:     { type: String, default: "" },
            isApproved: { type: Boolean, default: false },
          }
        ],
      }
    ],
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
