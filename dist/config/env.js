import dotenv from "dotenv";
import { z } from "zod";
dotenv.config();
const schema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().default(5000),
    CLIENT_URL: z.string().url(),
    MONGO_URI: z.string().min(1),
    JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 chars"),
    JWT_EXPIRES_IN: z.string().default("7d"),
    PAYSTACK_SECRET_KEY: z.string().min(1),
    PAYSTACK_PUBLIC_KEY: z.string().min(1),
    //   PAYSTACK_WEBHOOK_SECRET: z.string().min(1),
    CLOUDINARY_CLOUD_NAME: z.string().min(1),
    CLOUDINARY_API_KEY: z.string().min(1),
    CLOUDINARY_API_SECRET: z.string().min(1),
    //   MAIL_HOST: z.string().min(1),
    //   MAIL_PORT: z.coerce.number(),
    //   MAIL_SECURE: z
    //     .string()
    //     .default("false")
    //     .transform((v) => v === "true"),
    //   MAIL_USER: z.string().email(),
    //   MAIL_PASS: z.string().min(1),
    //   COMPANY_EMAIL: z.string().email(),
    BREVO_API_KEY: z.string().min(1),
    MAIL_FROM: z.string().email(),
    COMPANY_EMAIL: z.string().email(),
    SEED_SUPERADMIN_EMAIL: z.string().email(),
    SEED_SUPERADMIN_PASSWORD: z.string().min(8),
});
const parsed = schema.safeParse(process.env);
if (!parsed.success) {
    console.error("❌ Invalid environment variables:");
    console.error(parsed.error.flatten().fieldErrors);
    process.exit(1);
}
export const env = parsed.data;
//# sourceMappingURL=env.js.map