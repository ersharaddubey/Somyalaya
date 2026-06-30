const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const hpp = require("hpp");
const discoverRoutes = require('./routes/shared/discoverRoutes');
const uploadRoutes = require('./routes/upload.routes');

dotenv.config();
const connectDB = require("./config/db");

console.log("ENV CHECK -> PORT:", process.env.PORT);
console.log("ENV CHECK -> MONGODB_URI present:", !!process.env.MONGODB_URI);
console.log("ENV CHECK -> MONGO_URI present:", !!process.env.MONGO_URI);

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

// ---- CORS ----
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://interiorvista-7sss.onrender.com",
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true); // curl/mobile/server-to-server
    if (allowedOrigins.includes(origin)) return callback(null, true);
    console.warn("⚠️ CORS blocked for origin:", origin);
    return callback(new Error(`CORS policy: ${origin} allowed nahi hai`), false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// ---- Security: Helmet (includes clickjacking protection) ----
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  frameguard: { action: "deny" }, // X-Frame-Options: DENY — clickjacking block
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      frameAncestors: ["'none'"], // modern CSP clickjacking block
    },
  },
  hsts: {
    maxAge: 31536000,        // 1 saal — browser HTTPS hi use karega is domain ke liye
    includeSubDomains: true, // subdomains pe bhi enforce
    preload: true,           // browsers' HSTS preload list ke liye eligible
  },
}));

// ---- Security: HTTP Param Pollution ----
app.use(hpp());

// ---- Security: NoSQL Injection sanitizer (Express 5 compatible) ----
// express-mongo-sanitize Express 5 ke saath crash karta hai (req.query read-only)
// isliye custom middleware use kar rahe hain
app.use((req, res, next) => {
  const sanitize = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const key of Object.keys(obj)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete obj[key];
      } else if (typeof obj[key] === 'object') {
        sanitize(obj[key]);
      }
    }
  };
  sanitize(req.body);
  sanitize(req.params);
  // req.query — Express 5 mein read-only hai, touch nahi karte
  next();
});

// ---- Rate limiting ----
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts, please try again after 15 minutes" },
});
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

// ---- Body parser + static files ----
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ---- Request logger ----
app.use("/api", (req, res, next) => {
  console.log(`➡️  ${req.method} ${req.originalUrl}`);
  next();
});

// ---- Routes ----
app.use("/api", require("./routes/index"));
app.use("/api/customer",         require("./routes/customer/Customer.quoterequests"));
app.use("/api/public/portfolio", require("./routes/designer/publicPortfolio"));
app.use("/api/city-services",    require("./routes/shared/Cityserviceroutes"));
app.use('/api/discover',         discoverRoutes);
app.use('/api/upload',           uploadRoutes);

app.get("/", (req, res) => res.send("API Running"));

// ---- Health check ----
app.get("/api/health", (req, res) => {
  const mongoose = require("mongoose");
  res.json({
    status: "ok",
    dbConnected: mongoose.connection.readyState === 1,
    env: process.env.NODE_ENV || "not set",
  });
});

// ---- Global error handler ----
app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:", err.stack);
  const isDev = process.env.NODE_ENV === "development";
  res.status(err.status || 500).json({
    message: isDev ? err.message : "Something went wrong",
    ...(isDev && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});