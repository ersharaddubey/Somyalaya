<<<<<<< HEAD
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

// 🛠️ FIX: previously this called process.exit(1) whenever the initial connect
// failed OR whenever mongoose emitted a later 'error' event. That means a
// single transient DB hiccup (Atlas cluster waking up, brief network blip,
// etc.) killed the ENTIRE Express server — not just the DB layer — and every
// route (including ones with no DB dependency) started failing with
// "connection refused", which shows up in the browser as a blanket axios
// "Network Error" on save/update actions. The server process should never
// die because of a DB connectivity issue; it should log and let mongoose's
// built-in reconnection logic (and route-level try/catch) handle it.
const connectDB = async () => {
  const dbURI = process.env.MONGODB_URI;
  if (!dbURI) {
    console.error("❌ MONGODB_URI not found in .env file — DB-dependent routes will fail until this is set.");
    return false;
=======
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = async () => {
  const dbURI = process.env.MONGODB_URI;
  if (!dbURI) {
    console.error("❌ MONGODB_URI not found in .env file");
    process.exit(1);
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
  }
  try {
    await mongoose.connect(dbURI);
    console.log(`🔥 MongoDB Connected Successfully to: ${mongoose.connection.name}`);
<<<<<<< HEAD
    return true;
  } catch (err) {
    console.error("❌ MongoDB Connection Failed (server will keep running and mongoose will keep retrying):", err.message);
    return false;
  }
};

mongoose.connection.on('connected', () => console.log("✅ Mongoose Connected"));
mongoose.connection.on('disconnected', () => console.warn("⚠️ Mongoose Disconnected — will attempt to reconnect automatically"));
mongoose.connection.on('reconnected', () => console.log("✅ Mongoose Reconnected"));
// 🛠️ FIX: just log DB errors, never exit the process because of them.
mongoose.connection.on('error', err => console.error("Mongoose Error:", err.message));

=======
  } catch (err) {
    console.error("❌ MongoDB Connection Failed:", err.message);
    process.exit(1);
  }
};
mongoose.connection.on('connected', () => console.log("✅ Mongoose Connected"));
mongoose.connection.on('error', err => console.error("Mongoose Error:", err));
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
module.exports = connectDB;
