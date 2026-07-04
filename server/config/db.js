// 1. सबसे पहले dotenv को लोड करें ताकि .env फाइल रीड हो सके
require('dotenv').config(); 

const mongoose = require('mongoose');

const connectDB = async () => {
  const dbURI = process.env.MONGODB_URI;

  if (!dbURI) {
    console.error("❌ MONGODB_URI not found in .env file");
    process.exit(1);
  }

  try {
    await mongoose.connect(dbURI);
    // 2. लॉग में एक्चुअल कनेक्टेड DB का नाम देखने के लिए mongoose.connection.name प्रिंट करें
    console.log(`🔥 MongoDB Connected Successfully to: ${mongoose.connection.name}`);
  } catch (err) {
    console.error("❌ MongoDB Connection Failed:", err.message);
    process.exit(1);
  }
};

mongoose.connection.on('connected', () => console.log("✅ Mongoose Connected"));
mongoose.connection.on('error', err => console.error("Mongoose Error:", err));

module.exports = connectDB;