// Usage: npm run images. Runs daily from .github/workflows/indian-images.yml.
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const ImageRun = require("../models/shared/imageRunModel");
const { harvest } = require("../services/imageSearch");

const CATEGORIES = ["living room", "bedroom", "kitchen", "bathroom", "dining room", "pooja room", "study room", "balcony"];
const CITIES = ["Delhi", "Mumbai", "Jaipur", "Bengaluru", "Chennai", "Kolkata", "Hyderabad", "Pune", "Udaipur", "Kerala"];

(async () => {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  await mongoose.connect(process.env.MONGODB_URI);
  // One city per day keeps each run within the free API limits.
  const city = CITIES[Math.floor(Date.now() / 864e5) % CITIES.length];
  const jobs = CATEGORIES.flatMap(category => [`Indian ${category} interior`, `${city} ${category} interior`].map(query => ({ query, category })));
  const stored = await harvest(jobs);
  await ImageRun.create({ city, stored });
  console.log(`Indian images stored or refreshed: ${stored}`);
  await mongoose.disconnect();
})().catch(err => { console.error("Image fetch failed:", err.message); process.exit(1); });
