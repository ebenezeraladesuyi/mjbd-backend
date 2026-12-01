import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import type { JwtPayload } from "../types/index.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Admin } from "../model/Admin.js";
import { ApiError } from "../utils/ApiError.js";

/* ---------- Validation schemas ---------- */
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const createAdminSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).optional(),
  role: z.enum(["admin", "superAdmin"]).default("admin"),
});

/* ---------- Helpers ---------- */
// function signToken(payload: JwtPayload) {
//   return jwt.sign(payload, env.JWT_SECRET, {
//     expiresIn: (env.JWT_EXPIRES_IN ?? "7d") as jwt.SignOptions["expiresIn"],
//   });
// }
function signToken(payload: JwtPayload) {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: (env.JWT_EXPIRES_IN ?? "7d") as NonNullable<jwt.SignOptions["expiresIn"]>,
  });
}

/* ---------- POST /api/auth/login ---------- */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const body = loginSchema.parse(req.body);

  const admin = await Admin.findOne({ email: body.email }).select("+passwordHash");
  if (!admin) throw ApiError.unauthorized("Invalid credentials");

  const ok = await admin.comparePassword(body.password);
  if (!ok) throw ApiError.unauthorized("Invalid credentials");

  const token = signToken({
    sub: admin.id,
    role: admin.role,
    email: admin.email,
  });

  res.json({
    success: true,
    token,
    admin: {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    },
  });
});

/* ---------- GET /api/auth/me (protected) ---------- */
export const me = asyncHandler(async (req: Request, res: Response) => {
  res.json({ success: true, admin: (req as any).admin });
});

/* ---------- POST /api/auth/admins (superAdmin only) ---------- */
export const createAdmin = asyncHandler(async (req: Request, res: Response) => {
  const body = createAdminSchema.parse(req.body);

  const exists = await Admin.findOne({ email: body.email });
  if (exists) throw ApiError.conflict("Admin with this email already exists");

  const passwordHash = await Admin.hashPassword(body.password);

  const payload: {
    email: string;
    passwordHash: string;
    role: "admin" | "superAdmin";
    name?: string;
  } = {
    email: body.email,
    passwordHash,
    role: body.role,
  };
  if (body.name !== undefined) payload.name = body.name;

  const admin = await Admin.create(payload);

  res.status(201).json({
    success: true,
    admin: {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    },
  });
});