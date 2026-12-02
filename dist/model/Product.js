import { Schema, model, Document } from "mongoose";
import { PRODUCT_COLORS, PRODUCT_SIZES } from "../types/index.js";
const productSchema = new Schema({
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
}, { timestamps: true });
productSchema.index({ active: 1, comingSoon: 1, createdAt: -1 });
export const Product = model("Product", productSchema);
//# sourceMappingURL=Product.js.map