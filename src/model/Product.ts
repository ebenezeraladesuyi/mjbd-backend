import { Schema, model, Document } from "mongoose";
import { PRODUCT_COLORS, PRODUCT_SIZES, type ProductCategory, type ProductColor, type ProductSize } from "../types/index.js";
// import {
//   ProductCategory,
//   ProductColor,
//   ProductSize,
//   PRODUCT_COLORS,
//   PRODUCT_SIZES,
// } from "../types";

export interface IProduct extends Document {
  name: string;
  category: ProductCategory;
  basePrice: number;          // NGN
  colors: ProductColor[];
  sizes: ProductSize[];
  images: string[];           // Cloudinary URLs
  comingSoon: boolean;
  badge?: "Best Seller" | "New" | null;
  active: boolean;            // soft-delete / hide from gallery
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Round-Neck", "Polo", "Hoodie", "Tracksuit"],
      required: true,
    },
    basePrice: { type: Number, required: true, min: 0 },
    colors: {
      type: [String],
      enum: PRODUCT_COLORS,
      default: PRODUCT_COLORS,
    },
    sizes: {
      type: [String],
      enum: PRODUCT_SIZES,
      default: PRODUCT_SIZES,
    },
    images: { type: [String], default: [] },
    comingSoon: { type: Boolean, default: false },
    badge: {
      type: String,
      enum: ["Best Seller", "New", null],
      default: null,
    },
    active: { type: Boolean, default: true },
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

productSchema.index({ active: 1, comingSoon: 1, createdAt: -1 });

export const Product = model<IProduct>("Product", productSchema);