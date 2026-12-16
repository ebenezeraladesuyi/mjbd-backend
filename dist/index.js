import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { ensureSuperAdminSeed } from "./scripts/seedSuperAdmin.js";
import { logger } from "./utils/logger.js";
async function bootstrap() {
    await connectDB();
    await ensureSuperAdminSeed();
    const app = createApp();
    const server = app.listen(env.PORT, () => {
        logger.info(`🚀 MJBD API running on http://localhost:${env.PORT}`);
        logger.info(`🌍 Environment: ${env.NODE_ENV}`);
        // logger.info(`🔗 Client: ${env.CLIENT_URL}`);
    });
    const shutdown = async (signal) => {
        logger.warn(`${signal} received — shutting down gracefully...`);
        server.close(() => process.exit(0));
        setTimeout(() => process.exit(1), 10_000);
    };
    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
}
bootstrap().catch((err) => {
    logger.error("Failed to boot server", err);
    process.exit(1);
});
//# sourceMappingURL=index.js.map