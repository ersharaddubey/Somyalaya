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
const uploadRoutes = require('./routes/uploadRoutes');
const paymentRoutes = require("./routes/shared/paymentRoutes");

<<<<<<< HEAD
// 🛠️ FIX: dotenv.config() setup for proper .env tracking from root or server folder
dotenv.config({ path: path.join(__dirname, '.env') });
=======
dotenv.config();
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
const connectDB = require("./config/db");

console.log("ENV CHECK -> PORT:", process.env.PORT);
console.log("ENV CHECK -> MONGODB_URI present:", !!process.env.MONGODB_URI);

// Connect Database
connectDB()
<<<<<<< HEAD
  .then(isConnected => {
    if (!isConnected) {
      console.error("❌ MongoDB is NOT connected — DB-dependent routes will fail until MONGODB_URI is fixed and the server restarted.");
      return;
    }
=======
  .then(() => {
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
    console.log("✅ MongoDB connected successfully");
    try {
      require('./models/customer/quoteRequestModel'); 
      console.log("✅ Quote Model registered successfully");
    } catch (e) {
      console.warn("⚠️ Quote Model register karne me dikkat aayi, check your model path:", e.message);
    }
  })
  .catch(err => console.error("❌ MongoDB connection FAILED:", err.message));

const app = express();
const server = http.createServer(app);
<<<<<<< HEAD

// 🛠️ Allowed Origins Array
const allowedOrigins = [
  "http://localhost:5173", 
  "http://localhost:3000", 
  "https://somyalaya.up.railway.app", 
  "https://accurate.up.railway.app",
  "https://somyalaya.com",        
  "https://www.somyalaya.com"    
];

// Helper function to validate dynamic origins
const checkOrigin = (origin, callback) => {
  if (!origin) return callback(null, true);
  if (allowedOrigins.includes(origin)) return callback(null, true);
  if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true);
  console.warn("⚠️ CORS blocked for origin:", origin);
  return callback(new Error(`CORS policy: ${origin} allowed nahi hai`), false);
};

// 🛠️ Socket.io Setup
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true
=======
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
  }
});

const userSockets = {};
io.on("connection", socket => {
  socket.on("join", userId => {
    userSockets[userId] = socket.id;
    console.log(`User ${userId} joined socket ${socket.id}`);
  });
  
  socket.on("disconnect", () => {
    for (const [uid, sid] of Object.entries(userSockets)) {
      if (sid === socket.id) {
        delete userSockets[uid];
        break;
      }
    }
  });
});

app.set("io", io);
app.set("userSockets", userSockets);

<<<<<<< HEAD
// 🛠️ CORS Middleware
app.use(cors({
  origin: checkOrigin,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type", 
    "Authorization", 
    "X-Requested-With", 
    "Accept", 
    "x-request-timestamp", 
    "x-request-nonce"     
  ]
=======
// 🛠️ FIX: Added your new custom domains to avoid CORS blocks in production
const allowedOrigins = [
  "http://localhost:5173", 
  "http://localhost:3000", 
  "https://somyalaya.up.railway.app", 
  "https://accurate.up.railway.app",
  "https://somyalaya.com",        
  "https://www.somyalaya.com"    
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    // allow any localhost with any port (useful for Vite dev server choosing ports)
    if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true);
    console.warn("⚠️ CORS blocked for origin:", origin);
    return callback(new Error(`CORS policy: ${origin} allowed nahi hai`), false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
}));

app.use(helmet({
  crossOriginResourcePolicy: {
    policy: "cross-origin"
  },
  frameguard: {
    action: "deny"
  },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      frameAncestors: ["'none'"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

app.use(hpp());

<<<<<<< HEAD
const { authLimiter, leadSubmissionLimiter } = require("./middleware/rateLimiterMiddleware");
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

// 🛠️ Request size thresholding updates
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// 🛠️ Sanitation layers pipeline
=======
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
app.use((req, res, next) => {
  const sanitize = obj => {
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
  next();
});

<<<<<<< HEAD
=======
const { authLimiter, leadSubmissionLimiter } = require("./middleware/rateLimiterMiddleware");
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
app.use((req, res, next) => {
  if (!req.body || typeof req.body !== "object") req.body = {};
  next();
});

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api", (req, res, next) => {
  console.log(`➡️  ${req.method} ${req.originalUrl}`);
  next();
});

<<<<<<< HEAD
// ==========================================
// 🚀 App Routes
// ==========================================

// 👇 Contact route ab yahan hai — express.json() ke BAAD, isliye req.body sahi se parse hoga
app.use('/api/contact', require('./routes/shared/contactRoutes'));

app.use("/api", require("./routes/index"));

// 🆕 Direct integration for product routes to handle /api/products/bulk-import safely
app.use("/api/products", require("./routes/admin/productRoutes")); 

=======
// App Routes
app.use("/api", require("./routes/index"));
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
app.use("/api/customer", require("./routes/customer/quoteRequestRoutes"));
app.use("/api/public/portfolio", require("./routes/designer/publicPortfolioRoutes"));
app.use("/api/public/projects", require("./routes/designer/publicProjectRoutes"));
app.use("/api/city-services", require("./routes/shared/cityServiceRoutes"));
app.use('/api/designer', require('./routes/designer/designerRoutes'));
app.use('/api/discover', discoverRoutes);
app.use('/api/upload', uploadRoutes);
app.use("/api/payment", paymentRoutes);

app.get("/", (req, res) => res.send("API Running"));

app.get("/api/health", (req, res) => {
  const mongoose = require("mongoose");
  res.json({
    status: "ok",
    dbConnected: mongoose.connection.readyState === 1,
    env: process.env.NODE_ENV || "not set"
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:", err.stack);
  const isDev = process.env.NODE_ENV === "development";
  res.status(err.status || 500).json({
    message: isDev ? err.message : "Something went wrong",
    ...(isDev && { stack: err.stack })
  });
});

<<<<<<< HEAD
// Server Start
=======
// 🛠️ FIX: Hardcoded host hatakar "0.0.0.0" lagaya taaki Railway proxies external traffic properly route kar sakein
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
const PORT = process.env.PORT || 5001;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});