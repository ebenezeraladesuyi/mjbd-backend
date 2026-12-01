import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import authRouter from "./routes/auth.routes.js";

export function createApp() {
  const app = express();

  // Security
  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    })
  );

  // Rate limiting (basic — tighten per route later)
  app.use(
    "/api",
    rateLimit({
      windowMs: 60 * 1000,
      max: 120,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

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
  
  // app.use("/api/products", productRoutes);
  // app.use("/api/orders", orderRoutes);
  // app.use("/api/payments", paymentRoutes);
  // app.use("/api/regions", regionRoutes);
  // app.use("/api/track", trackRoutes);

  // 404 + error handling (must be last)
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}