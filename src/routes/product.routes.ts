import { Router } from "express";
import { requireAuth, requireSuperAdmin } from "../middleware/auth.js";
import { createProduct, deleteProduct, getProduct, listProducts, updateProduct } from "../controller/product.controller.js";

const productRouter = Router();

// Public
productRouter.get("/", listProducts);
productRouter.get("/:id", getProduct);

// Admin
productRouter.post("/", requireAuth, createProduct);
productRouter.patch("/:id", requireAuth, updateProduct);

// SuperAdmin only
productRouter.delete("/:id", requireAuth, requireSuperAdmin, deleteProduct);

export default productRouter;