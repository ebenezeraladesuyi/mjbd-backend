import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { Admin } from "../model/Admin.js";
import { env } from "../config/env.js";
/** Attaches req.admin if a valid JWT is present. */
export async function requireAuth(req, _res, next) {
    try {
        const header = req.headers.authorization;
        if (!header || !header.startsWith("Bearer ")) {
            throw ApiError.unauthorized("Missing or malformed Authorization header");
        }
        const token = header.slice(7);
        const payload = jwt.verify(token, env.JWT_SECRET);
        const admin = await Admin.findById(payload.sub);
        if (!admin)
            throw ApiError.unauthorized("Admin no longer exists");
        req.admin = {
            id: admin.id,
            email: admin.email,
            role: admin.role,
            name: admin.name,
        };
        next();
    }
    catch (err) {
        if (err instanceof jwt.JsonWebTokenError) {
            return next(ApiError.unauthorized("Invalid or expired token"));
        }
        next(err);
    }
}
/** Only superAdmin can proceed. Use AFTER requireAuth. */
export function requireSuperAdmin(req, _res, next) {
    const admin = req.admin;
    if (!admin || admin.role !== "superAdmin") {
        return next(ApiError.forbidden("SuperAdmin access required"));
    }
    next();
}
//# sourceMappingURL=auth.js.map