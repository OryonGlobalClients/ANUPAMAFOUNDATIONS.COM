import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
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
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });
const app = express();
app.set("trust proxy", 1);
const PORT = Number(process.env.PORT || 5000);
function normalizeOrigin(origin) {
    return origin.trim().replace(/\/+$/, "");
}
const envOrigins = [process.env.FRONTEND_URL, process.env.CORS_ORIGINS]
    .filter(Boolean)
    .flatMap((value) => String(value).split(","))
    .map(normalizeOrigin)
    .filter(Boolean);
const allowedOrigins = new Set([
    ...envOrigins,
    "https://anupamafoundations.com",
    "https://www.anupamafoundations.com",
    "http://anupamafoundations.com",
    "http://www.anupamafoundations.com",
    "https://anupamafoundations-com.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]);
function isOriginAllowed(origin) {
    const normalized = normalizeOrigin(origin);
    if (allowedOrigins.has(normalized))
        return true;
    return /^https:\/\/anupamafoundations(-[a-z0-9-]+)?\.vercel\.app$/i.test(normalized);
}
const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || isOriginAllowed(origin)) {
            callback(null, true);
            return;
        }
        callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    optionsSuccessStatus: 204,
};
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(cookieParser());
// Raw body handler specifically for Razorpay Webhook HMAC verification
app.post("/api/webhooks/razorpay", express.raw({ type: "application/json" }), async (req, res) => {
    try {
        const rawBody = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : "";
        const signature = String(req.headers["x-razorpay-signature"] || "");
        const result = await handleRazorpayWebhook(rawBody, signature);
        res.status(result.status).json(result.body);
    }
    catch {
        res.status(500).json({ error: "Webhook error" });
    }
});
app.use(express.json({ limit: "10mb" }));
app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));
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
// Serve built React SPA from ../../frontend/dist when running as a unified MERN server
const distCandidates = [
    path.resolve(__dirname, "../../frontend/dist"),
    path.resolve(process.cwd(), "../frontend/dist"),
    path.resolve(process.cwd(), "frontend/dist"),
];
const frontendDist = distCandidates.find((dir) => fs.existsSync(path.join(dir, "index.html")));
if (frontendDist) {
    app.use(express.static(frontendDist));
    app.get("*", (req, res, next) => {
        if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) {
            next();
            return;
        }
        res.sendFile(path.join(frontendDist, "index.html"));
    });
}
// Global error handler
app.use((err, _req, res, _next) => {
    console.error("Unhandled Express error:", err);
    res.status(500).json({ error: "Internal server error" });
});
async function bootstrap() {
    if (isMongoConfigured()) {
        try {
            await ensureMongoSeeded();
            console.log("Connected to MongoDB and verified seed data.");
        }
        catch (err) {
            console.error("MongoDB connection error:", err);
        }
    }
    else {
        console.log("MONGODB_URI not set; using local JSON store fallback for development.");
    }
    const cloud = await verifyCloudinaryConnection();
    if (cloud.configured) {
        console.log(cloud.connected
            ? "Connected to Cloudinary media storage."
            : "Cloudinary configured, but ping failed (check credentials or network).");
    }
    app.listen(PORT, () => {
        console.log(`Anupama Foundation Express API listening on http://localhost:${PORT}`);
    });
}
bootstrap();
