// adminimport { Schema, model, Document, Model } from "mongoose";
import bcrypt from "bcryptjs";
import { Document, model, Model, Schema } from "mongoose";
import type { AdminRole } from "../types/index.js";

export interface IAdmin extends Document {
  email: string;
  passwordHash: string;
  role: AdminRole;
  name?: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(plain: string): Promise<boolean>;
}

interface IAdminModel extends Model<IAdmin> {
  hashPassword(plain: string): Promise<string>;
}

const adminSchema = new Schema<IAdmin, IAdminModel>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // never returned by default
    },
    role: {
      type: String,
      enum: ["admin", "superAdmin"],
      default: "admin",
      required: true,
    },
    name: { type: String, trim: true },
  },
  { timestamps: true }
);

adminSchema.statics.hashPassword = async (plain: string) => {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plain, salt);
};

adminSchema.methods.comparePassword = async function (plain: string) {
  return bcrypt.compare(plain, this.passwordHash);
};

export const Admin = model<IAdmin, IAdminModel>("Admin", adminSchema);