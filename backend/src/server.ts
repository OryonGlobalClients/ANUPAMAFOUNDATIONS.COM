import "dotenv/config";
import path from "path";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { publicAndCrudRouter } from "./routes/publicRoutes.js";
import { handleRazorpayWebhook, paymentRouter } from "./routes/paymentRoutes.js";
import { authAndAdminRouter } from "./routes/authAndAdminRoutes.js";
import { isMongoConfigured } from "./lib/db.js";
import { ensureMongoSeeded } from "./lib/repository.js";
import { verifyCloudinaryConnection } from "./lib/cloudinary.js";
import { isRazorpayConfigured } from "./lib/razorpay.js";

const app = express();
const PORT = Number(process.env.PORT || 5000);
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(
  cors({
    origin: [FRONTEND_URL, "http://localhost:5173", "http://localhost:4173"],
    credentials: true,
  })
);
app.use(cookieParser());

// Raw body handler specifically for Razorpay Webhook HMAC verification
app.post(
  "/api/webhooks/razorpay",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    try {
      const rawBody = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : "";
      const signature = String(req.headers["x-razorpay-signature"] || "");
      const result = await handleRazorpayWebhook(rawBody, signature);
      res.status(result.status).json(result.body);
    } catch {
      res.status(500).json({ error: "Webhook error" });
    }
  }
);

app.use(express.json({ limit: "10mb" }));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/api/health", async (_req, res) => {
  const cloudinaryStatus = await verifyCloudinaryConnection();
  res.json({
    ok: true,
    stack: "MERN (MongoDB, Express, React, Node.js)",
    mongoConfigured: isMongoConfigured(),
    mongoConnected: mongoose.connection.readyState === 1,
    cloudinaryConfigured: cloudinaryStatus.configured,
    cloudinaryConnected: cloudinaryStatus.connected,
    razorpayConfigured: isRazorpayConfigured(),
  });
});

app.use("/api", publicAndCrudRouter);
app.use("/api", paymentRouter);
app.use("/api", authAndAdminRouter);

// Global error handler
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error("Unhandled Express error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
);

async function bootstrap() {
  if (isMongoConfigured()) {
    try {
      await ensureMongoSeeded();
      console.log("Connected to MongoDB and verified seed data.");
    } catch (err) {
      console.error("MongoDB connection error:", err);
    }
  } else {
    console.log("MONGODB_URI not set; using local JSON store fallback for development.");
  }

  const cloud = await verifyCloudinaryConnection();
  if (cloud.configured) {
    console.log(
      cloud.connected
        ? "Connected to Cloudinary media storage."
        : "Cloudinary configured, but ping failed (check credentials or network)."
    );
  }

  app.listen(PORT, () => {
    console.log(`Anupama Foundation Express API listening on http://localhost:${PORT}`);
  });
}

bootstrap();
