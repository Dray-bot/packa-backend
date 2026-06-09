import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";
import bodyParser from "body-parser";

import authRoutes from "./routes/authRoutes.js";
import shipmentRoutes from "./routes/shipmentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

/* =========================
SOCKET.IO ENGINE
========================= */
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log(`Connected: ${socket.id}`);

  socket.on("join-admin", () => socket.join("admin-room"));

  socket.on("join-rider", (riderId) => {
    if (!riderId) return;
    socket.join(`rider-${riderId}`);
  });

  socket.on("track-shipment", (trackingId) => {
    socket.join(`track-${trackingId}`);
  });

  socket.on("disconnect", () => {
    console.log(`Disconnected: ${socket.id}`);
  });
});

app.set("io", io);

/* =========================
MIDDLEWARE
========================= */
app.use(
  cors({
    origin: ["http://localhost:3000"],
    credentials: true,
  })
);

/* Stripe webhook MUST stay raw */
app.use("/api/payments/webhook", bodyParser.raw({ type: "application/json" }));

app.use(express.json());

/* =========================
HEALTH
========================= */
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Packa Live Server Running",
  });
});

/* =========================
ROUTES
========================= */
app.use("/api/auth", authRoutes);
app.use("/api/shipments", shipmentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payments", paymentRoutes);

/* =========================
404
========================= */
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

/* =========================
START
========================= */
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});