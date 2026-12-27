const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");
const helmet = require("helmet");
const hpp = require("hpp");
const discoverRoutes = require('./routes/shared/discoverRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const paymentRoutes = require("./routes/shared/paymentRoutes");

dotenv.config({ path: path.join(__dirname, '.env') });
const connectDB = require("./config/db");

console.log("ENV CHECK -> PORT:", process.env.PORT);
console.log("ENV CHECK -> MONGODB_URI present:", !!process.env.MONGODB_URI);

connectDB()
  .then(isConnected => {
    if (!isConnected) {
      console.error("❌ MongoDB is NOT connected — DB-dependent routes will fail until MONGODB_URI is fixed and the server restarted.");
      return;
    }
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
app.set("trust proxy", 1); // behind Vercel/Render proxy: rate limits need the real client IP
const server = http.createServer(app);

// 🛠️ Allowed Origins
const allowedOrigins = [
  "http://localhost:5173", 
  "http://localhost:3000", 
  "https://somyalaya.vercel.app",
  "https://somyalaya-fnyd.vercel.app",
  "https://somyalaya.com",        
  "https://www.somyalaya.com",
  "https://somyalayaweb.onrender.com"
];

const checkOrigin = (origin, callback) => {
  if (!origin) return callback(null, true);
  if (allowedOrigins.includes(origin)) return callback(null, true);
  if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true);
  console.warn("⚠️ CORS blocked for origin:", origin);
  return callback(new Error(`CORS policy: ${origin} allowed nahi hai`), false);
};

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true
  }
});

const userSockets = {};
io.on("connection", socket => {
  try {
    const { id } = require("jsonwebtoken").verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
    userSockets[id] = socket.id;
  } catch {
    return socket.disconnect(true);
  }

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

app.use(cors({
  origin: checkOrigin,
  credentials: true,
  exposedHeaders: ["X-Total-Count", "X-Page", "X-Total-Pages"],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type", 
    "Authorization", 
    "X-Requested-With", 
    "Accept", 
    "x-request-timestamp", 
    "x-request-nonce"     
  ]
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

const { authLimiter, publicWriteLimiter } = require("./middleware/rateLimiterMiddleware");
app.use(["/api/auth/refresh", "/api/discover/ask"], publicWriteLimiter);
app.use(require("compression")());
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

// Preserve the exact Cashfree webhook bytes for provider signature verification.
app.use("/api/payment/webhook", express.raw({ type: "application/json", limit: "1mb" }));
// Large bodies (base64 images) are accepted only with a valid login token.
const signedIn = req => {
  try {
    return !!require("jsonwebtoken").verify(req.headers.authorization?.split(" ")[1], process.env.JWT_SECRET);
  } catch { return false; }
};
const parsers = limit => [express.json({ limit }), express.urlencoded({ extended: true, limit })];
const large = parsers('25mb'), small = parsers('1mb');
[0, 1].forEach(i => app.use((req, res, next) => (signedIn(req) ? large : small)[i](req, res, next)));

app.use((req, res, next) => {
  const sanitize = obj => {
    if (!obj || typeof obj !== 'object') return;
    for (const key of Object.keys(obj)) {
      if (key.startsWith('$') || key.includes('.')) {
        if (key === 'avatar') continue; 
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

app.use((req, res, next) => {
  if (!req.body || typeof req.body !== "object") req.body = {};
  next();
});

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api", (req, res, next) => {
  console.log(`➡️  ${req.method} ${req.baseUrl}${req.path}`); // no query strings: they can hold personal data
  next();
});

// Log slow and failed API calls (path only, no query strings).
app.use("/api", (req, res, next) => {
  const start = Date.now(), path = req.baseUrl + req.path;
  res.on("finish", () => {
    const ms = Date.now() - start;
    if (ms > 1000 || res.statusCode >= 500) console.warn(`SLOW_OR_FAILED ${req.method} ${path} ${res.statusCode} ${ms}ms`);
  });
  next();
});

// Internal error text goes to the server log, never to the visitor.
app.use("/api", (req, res, next) => {
  const json = res.json;
  res.json = function (body) {
    if (res.statusCode >= 500 && process.env.NODE_ENV !== "development") {
      console.error(JSON.stringify({ level: "error", method: req.method, path: req.baseUrl + req.path, status: res.statusCode, detail: body?.message || body?.error }));
      return json.call(this, { success: false, message: "Something went wrong" });
    }
    return json.call(this, body);
  };
  next();
});

// Routes
app.use('/api/metrics', require('./routes/shared/metricsRoutes'));
app.use('/api/contact', require('./routes/shared/contactRoutes'));
app.use("/api", require("./routes/index"));
app.use("/api/customer", require("./routes/customer/quoteRequestRoutes"));
app.use("/api/public/portfolio", require("./routes/designer/publicPortfolioRoutes"));
app.use("/api/public/projects", require("./routes/designer/publicProjectRoutes"));
app.use("/api/city-services", require("./routes/shared/cityServiceRoutes"));
app.use('/api/designer', require('./routes/designer/designerRoutes'));
app.use('/api/discover', discoverRoutes);
app.use('/api/upload', uploadRoutes);
app.use("/api/payment", paymentRoutes);

// Health check
app.get("/api/health", (req, res) => {
  const mongoose = require("mongoose");
  res.json({
    status: "ok",
    dbConnected: mongoose.connection.readyState === 1,
    env: process.env.NODE_ENV || "not set"
  });
});

// 404 handler (Express 5 compatible)
app.use((req, res) => {
  if (req.originalUrl.startsWith("/api")) {
    return res.status(404).json({ message: "API Route Not Found" });
  }
  res.status(404).json({ 
    message: "This is API server only. Frontend is at https://somyalaya.vercel.app" 
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:", err.stack);
  const isDev = process.env.NODE_ENV === "development";
  res.status(err.status || 500).json({
    message: isDev ? err.message : "Something went wrong",
    ...(isDev && { stack: err.stack })
  });
});

// Vercel + Local support
if (process.env.VERCEL) {
  module.exports = app;
} else {
  const PORT = process.env.PORT || 5001;
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}
