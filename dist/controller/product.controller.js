import { z } from "zod";
import { Types } from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Product } from "../model/Product.js";
import { PRODUCT_COLORS, PRODUCT_SIZES } from "../types/index.js";
import { deleteImage, publicIdFromUrl } from "../service/cloudinary.service.js";
/* ---------- Validation ---------- */
const productCreateSchema = z.object({
    name: z.string().min(1),
    category: z.enum(["Round-Neck", "Polo", "Hoodie", "Tracksuit"]),
    basePrice: z.number().min(0),
    colors: z.array(z.enum(PRODUCT_COLORS)).min(1).optional(),
    sizes: z.array(z.enum(PRODUCT_SIZES)).min(1).optional(),
    images: z.array(z.string().url()).min(1),
    comingSoon: z.boolean().optional(),
    badge: z.enum(["Best Seller", "New"]).nullable().optional(),
    description: z.string().optional(),
});
const productUpdateSchema = productCreateSchema.partial().extend({
    active: z.boolean().optional(),
});
/* ---------- Public: GET /api/products ---------- */
export const listProducts = asyncHandler(async (req, res) => {
    const { category, includeComingSoon } = req.query;
    const filter = { active: true };
    if (category)
        filter.category = category;
    if (includeComingSoon !== "true")
        filter.comingSoon = false;
    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: products.length, products });
});
/* ---------- Public: GET /api/products/:id ---------- */
export const getProduct = asyncHandler(async (req, res) => {
    const { id } = req.params;
    //   if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid product id");
    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
        throw ApiError.badRequest("Invalid product id");
    }
    const product = await Product.findOne({ _id: id, active: true });
    if (!product)
        throw ApiError.notFound("Product not found");
    res.json({ success: true, product });
});
/* ---------- Admin: POST /api/products ---------- */
export const createProduct = asyncHandler(async (req, res) => {
    const body = productCreateSchema.parse(req.body);
    const product = await Product.create({
        name: body.name,
        category: body.category,
        basePrice: body.basePrice,
        images: body.images,
        comingSoon: body.comingSoon ?? false,
        badge: body.badge ?? null,
        ...(body.colors !== undefined && { colors: body.colors }),
        ...(body.sizes !== undefined && { sizes: body.sizes }),
        ...(body.description !== undefined && { description: body.description }),
    });
    res.status(201).json({ success: true, product });
});
/* ---------- Admin: PATCH /api/products/:id ---------- */
export const updateProduct = asyncHandler(async (req, res) => {
    const { id } = req.params;
    //   if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid product id");
    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
        throw ApiError.badRequest("Invalid product id");
    }
    const body = productUpdateSchema.parse(req.body);
    const product = await Product.findById(id);
    if (!product)
        throw ApiError.notFound("Product not found");
    // If images are being replaced, clean up the removed Cloudinary assets
    if (body.images && body.images.length >= 0) {
        const newSet = new Set(body.images);
        const removed = product.images.filter((u) => !newSet.has(u));
        for (const url of removed) {
            const pid = publicIdFromUrl(url);
            if (pid) {
                try {
                    await deleteImage(pid);
                }
                catch {
                    // non-fatal — log if you want
                }
            }
        }
    }
    Object.assign(product, body);
    await product.save();
    res.json({ success: true, product });
});
/* ---------- SuperAdmin: DELETE /api/products/:id ---------- */
export const deleteProduct = asyncHandler(async (req, res) => {
    const { id } = req.params;
    //   if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid product id");
    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
        throw ApiError.badRequest("Invalid product id");
    }
    const product = await Product.findById(id);
    if (!product)
        throw ApiError.notFound("Product not found");
    // Clean up all Cloudinary images for this product
    for (const url of product.images) {
        const pid = publicIdFromUrl(url);
        if (pid) {
            try {
                await deleteImage(pid);
            }
            catch {
                // non-fatal
            }
        }
    }
    await product.deleteOne();
    res.json({ success: true, message: "Product deleted" });
});
//# sourceMappingURL=product.controller.js.map