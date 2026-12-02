import { Router } from "express";
import { createOrder, listOrders, getOrder, updateOrderStatus, deleteOrder, } from "../controller/order.controller.js";
import { requireAuth, requireSuperAdmin } from "../middleware/auth.js";
const orderRouter = Router();
// Public — checkout
orderRouter.post("/create-orders", createOrder);
// Admin
orderRouter.get("/list-orders", requireAuth, listOrders);
orderRouter.get("/:id/get-order", requireAuth, getOrder);
orderRouter.patch("/:id/update-order-status", requireAuth, updateOrderStatus);
// SuperAdmin only
orderRouter.delete("/:id/delete-order", requireAuth, requireSuperAdmin, deleteOrder);
export default orderRouter;
//# sourceMappingURL=order.routes.js.map