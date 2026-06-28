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
connectDB();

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

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api", require("./routes/index"));
app.use("/api/customer",             require("./routes/customer/Customer.quoterequests"));
app.use("/api/public/portfolio",     require("./routes/designer/publicPortfolio"));
app.use("/api/city-services",         require("./routes/shared/Cityserviceroutes"));
app.use('/api/discover',             discoverRoutes);
app.use('/api/upload',               uploadRoutes);

app.get("/", (req, res) => res.send("API Running"));

app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:", err.stack);
  res.status(500).json({ message: err.message });
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
