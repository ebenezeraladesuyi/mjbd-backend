import { Router } from "express";
import {
  createOrder,
  listOrders,
  getOrder,
  updateOrderStatus,
  deleteOrder,
} from "../controller/order.controller.js";
import { requireAuth, requireSuperAdmin } from "../middleware/auth.js";

const orderRouter = Router();

// Public — checkout
orderRouter.post("/", createOrder);

// Admin
orderRouter.get("/", requireAuth, listOrders);
orderRouter.get("/:id", requireAuth, getOrder);
orderRouter.patch("/:id/status", requireAuth, updateOrderStatus);

// SuperAdmin only
orderRouter.delete("/:id", requireAuth, requireSuperAdmin, deleteOrder);

export default orderRouter;