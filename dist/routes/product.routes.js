import { Router } from "express";
import { requireAuth, requireSuperAdmin } from "../middleware/auth.js";
import { createProduct, deleteProduct, getProduct, listProducts, updateProduct } from "../controller/product.controller.js";
const productRouter = Router();
// Public
productRouter.get("/list-products", listProducts);
productRouter.get("/:id/get-product", getProduct);
// Admin
productRouter.post("/create-product", requireAuth, createProduct);
productRouter.patch("/:id/update-product", requireAuth, updateProduct);
// SuperAdmin only
productRouter.delete("/:id/delete-product", requireAuth, requireSuperAdmin, deleteProduct);
export default productRouter;
//# sourceMappingURL=product.routes.js.map