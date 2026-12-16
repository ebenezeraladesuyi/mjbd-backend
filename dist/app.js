import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import authRouter from "./routes/auth.routes.js";
import uploadRouter from "./routes/upload.routes.js";
import productRouter from "./routes/product.routes.js";
import regionRouter from "./routes/region.routes.js";
import orderRouter from "./routes/order.routes.js";
import paymentRouter from "./routes/payment.routes.js";
import trackRouter from "./routes/track.routes.js";
const allowedOrigins = [
    'https://mjbd.com.ng',
    'https://localhost:5173'
];
export function createApp() {
    const app = express();
    // Security
    app.use(helmet());
    app.use(cors({
        // origin: env.CLIENT_URL,
        // credentials: true,
        origin: function (origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            }
            else {
                callback(new Error('Not allowed by CORS'));
            }
        },
        credentials: true
    }));
    // app.use(cors())
    // Rate limiting (basic — tighten per route later)
    app.use("/api", rateLimit({
        windowMs: 60 * 1000,
        max: 120,
        standardHeaders: true,
        legacyHeaders: false,
    }));
    // Logging
    app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
    // Body parsing (note: Paystack webhook needs raw body later — handled in its route)
    app.use(express.json({ limit: "1mb" }));
    app.use(express.urlencoded({ extended: true }));
    // Health check
    app.get("/api/health", (_req, res) => {
        res.json({
            success: true,
            service: "MJBD API",
            status: "ok",
            time: new Date().toISOString(),
            env: env.NODE_ENV,
        });
    });
    app.use("/api/auth", authRouter);
    app.use("/api/upload", uploadRouter);
    app.use("/api/products", productRouter);
    app.use("/api/regions", regionRouter);
    app.use("/api/orders", orderRouter);
    app.use("/api/payments", paymentRouter);
    app.use("/api/track", trackRouter);
    // 404 + error handling (must be last)
    app.use(notFoundHandler);
    app.use(errorHandler);
    return app;
}
//# sourceMappingURL=app.js.map