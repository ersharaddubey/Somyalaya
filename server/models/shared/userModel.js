const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const argon2 = require("argon2"); // argon2id by default

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    default: ""
  },
  address: {
    type: String,
    default: ""
  },
  city: {
    type: String,
    default: ""
  },
  state: {
    type: String,
    default: ""
  },
  country: {
    type: String,
    default: "India"
  },
  
  // 🛠️ फिक्स 1: 'avatar' फ़ील्ड यहाँ जोड़ी गई है ताकि फ्रंटएंड की Base64 स्ट्रिंग इग्नोर न हो
  avatar: {
    type: String,
    default: ""
  },
  
  profileImage: {
    type: String,
    default: ""
  },
  // public profile address: /designers/<slug>
  slug: {
    type: String,
    unique: true,
    sparse: true
  },
  role: {
    type: String,
    enum: ["customer", "designer", "admin"],
    default: "customer"
  },
  // false = waiting for admin. Missing (older accounts) counts as approved.
  isApproved: {
    type: Boolean
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedAt: {
    type: Date,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  profileImageId: {
    type: String,
    default: ""
  },
  coverImage: {
    type: String,
    default: ""
  },
  coverImageId: {
    type: String,
    default: ""
  },
  headline: {
    type: String,
    default: ""
  },
  bio: {
    type: String,
    default: ""
  },
  experience: {
    type: String,
    default: ""
  },
  skills: [{
    type: String
  }],
  signatureStyle: {
    type: String,
    default: ""
  },
  specialization: {
    type: String,
    default: ""
  },
  socials: {
    type: Map,
    of: String,
    default: {}
  },
  myReferralCode: {
    type: String,
    unique: true,
    sparse: true
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  refreshToken: {
    type: String,
    default: null,
    select: false
  },
  resetPasswordToken: {
    type: String,
    default: null,
    select: false
  },
  resetPasswordExpire: {
    type: Date,
    default: null,
    select: false
  },
  failedLoginAttempts: {
    type: Number,
    default: 0,
    select: false
  },
  lockUntil: {
    type: Date,
    default: null,
    select: false
  },
  portfolio: [{
    title: {
      type: String,
      default: ""
    },
    slug: {
      type: String,
      index: true
    },
    description: {
      type: String,
      default: ""
    },
    galleryUrls: [{
      type: String
    }],
    category: {
      type: String,
      default: ""
    },
    subCategory: {
      type: String,
      default: ""
    },
    region: {
      type: String,
      default: ""
    },
    services: {
      type: String,
      default: ""
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    faqs: [{
      question: {
        type: String,
        default: ""
      },
      answer: {
        type: String,
        default: ""
      },
      isApproved: {
        type: Boolean,
        default: false
      }
    }]
  }]
}, {
  timestamps: true
});

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await argon2.hash(this.password);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return this.password.startsWith("$argon2")
    ? argon2.verify(this.password, enteredPassword)
    : bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpire;
  delete obj.failedLoginAttempts;
  delete obj.lockUntil;
  delete obj.__v;
  return obj;
};

userSchema.index({ role: 1, isActive: 1, createdAt: -1 });
module.exports = mongoose.model("User", userSchema);