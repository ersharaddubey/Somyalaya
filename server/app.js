const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");
const discoverRoutes = require('./routes/shared/discoverRoutes');
const uploadRoutes = require('./routes/upload.routes');

dotenv.config();
const connectDB = require("./config/db");

// ---- DEBUG: confirm critical env vars are actually present on Render ----
console.log("ENV CHECK -> PORT:", process.env.PORT);
console.log("ENV CHECK -> MONGODB_URI present:", !!process.env.MONGODB_URI);
console.log("ENV CHECK -> MONGO_URI present:", !!process.env.MONGO_URI);

// ---- DB connect with explicit success/fail logging ----
connectDB()
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch((err) => console.error("❌ MongoDB connection FAILED:", err.message));

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

const userSockets = {};
io.on("connection", (socket) => {
  socket.on("join", (userId) => {
    userSockets[userId] = socket.id;
    console.log(`User ${userId} joined socket ${socket.id}`);
  });
  socket.on("disconnect", () => {
    for (const [uid, sid] of Object.entries(userSockets)) {
      if (sid === socket.id) { delete userSockets[uid]; break; }
    }
  });
});

app.set("io", io);
app.set("userSockets", userSockets);

// ---- Explicit CORS: allow local dev + live frontend domain(s) ----
// Replace/add your actual live frontend URL(s) here
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://interiorvista-7sss.onrender.com", // your live frontend
];

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (curl, server-to-server, mobile apps)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    console.warn("⚠️ CORS blocked for origin:", origin);
    return callback(null, true); // TEMP: allow all while debugging; tighten later
  },
  credentials: true,
}));

app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ---- DEBUG: log every incoming API request ----
app.use("/api", (req, res, next) => {
  console.log(`➡️  ${req.method} ${req.originalUrl}`);
  next();
});

app.use("/api", require("./routes/index"));
app.use("/api/customer",             require("./routes/customer/Customer.quoterequests"));
app.use("/api/public/portfolio",     require("./routes/designer/publicPortfolio"));
app.use("/api/city-services",         require("./routes/shared/Cityserviceroutes"));
app.use('/api/discover',             discoverRoutes);
app.use('/api/upload',               uploadRoutes);

app.get("/", (req, res) => res.send("API Running"));

// ---- Simple health check to verify live deploy + DB state quickly ----
app.get("/api/health", (req, res) => {
  const mongoose = require("mongoose");
  res.json({
    status: "ok",
    dbConnected: mongoose.connection.readyState === 1,
    env: process.env.NODE_ENV || "not set",
  });
});

app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:", err.stack);
  res.status(500).json({ message: err.message });
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});