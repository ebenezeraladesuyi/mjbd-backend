import { env } from "../config/env.js";
import { Admin } from "../model/Admin.js";
import { logger } from "../utils/logger.js";
export async function ensureSuperAdminSeed() {
    const existing = await Admin.findOne({ role: "superAdmin" });
    if (existing) {
        logger.info(`👤 SuperAdmin already exists: ${existing.email}`);
        return;
    }
    const passwordHash = await Admin.hashPassword(env.SEED_SUPERADMIN_PASSWORD);
    await Admin.create({
        email: env.SEED_SUPERADMIN_EMAIL,
        passwordHash,
        role: "superAdmin",
        name: "SuperAdmin",
    });
    logger.info(`👑 Seeded initial SuperAdmin: ${env.SEED_SUPERADMIN_EMAIL} (change the password after first login!)`);
}
//# sourceMappingURL=seedSuperAdmin.js.map