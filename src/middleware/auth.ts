
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import type { JwtPayload } from "../types/index.js";
import { Admin } from "../model/Admin.js";
import { env } from "../config/env.js";

/** Attaches req.admin if a valid JWT is present. */
export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw ApiError.unauthorized("Missing or malformed Authorization header");
    }

    const token = header.slice(7);
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    const admin = await Admin.findById(payload.sub);
    if (!admin) throw ApiError.unauthorized("Admin no longer exists");

    (req as any).admin = {
      id: admin.id,
      email: admin.email,
      role: admin.role,
      name: admin.name,
    };

    next();
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) {
      return next(ApiError.unauthorized("Invalid or expired token"));
    }
    next(err);
  }
}

/** Only superAdmin can proceed. Use AFTER requireAuth. */
export function requireSuperAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  const admin = (req as any).admin;
  if (!admin || admin.role !== "superAdmin") {
    return next(ApiError.forbidden("SuperAdmin access required"));
  }
  next();
}