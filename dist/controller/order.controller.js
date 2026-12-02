import { z } from "zod";
import { Types } from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Order } from "../model/Order.js";
import { computeOrder } from "../service/pricing.service.js";
import { generateOrderId } from "../service/orderId.service.js";
import { initializeTransaction } from "../service/paystack.service.js";
import { sendNewOrderToCompany, sendOrderConfirmationToCustomer, sendStatusUpdateToCustomer } from "../service/mail.sevice.js";
import { env } from "../config/env.js";
import { PRODUCT_COLORS, PRODUCT_SIZES, ORDER_STATUSES } from "../types/index.js";
// const orderItemSchema = z.object({
//   productId: z.string(),
//   color: z.enum(PRODUCT_COLORS as [string, ...string[]]),
//   size: z.enum(PRODUCT_SIZES as [string, ...string[]]),
//   quantity: z.number().int().min(1),
//   placement: z.enum(["Front", "Back", "FrontAndBack"]),
//   inscription: z.string().max(500).optional(),
// });
const orderItemSchema = z
    .object({
    productId: z.string(),
    color: z.custom((v) => typeof v === "string" && PRODUCT_COLORS.includes(v), { message: "Invalid color" }),
    size: z.custom((v) => typeof v === "string" && PRODUCT_SIZES.includes(v), { message: "Invalid size" }),
    quantity: z.number().int().min(1),
    placement: z.custom((v) => v === "Front" || v === "Back" || v === "FrontAndBack", { message: "Invalid placement" }),
    frontInscription: z.string().max(500).optional(),
    backInscription: z.string().max(500).optional(),
})
    .superRefine((item, ctx) => {
    if ((item.placement === "Front" || item.placement === "FrontAndBack") &&
        !item.frontInscription?.trim()) {
        ctx.addIssue({
            code: "custom",
            path: ["frontInscription"],
            message: "Front inscription is required for this placement",
        });
    }
    if ((item.placement === "Back" || item.placement === "FrontAndBack") &&
        !item.backInscription?.trim()) {
        ctx.addIssue({
            code: "custom",
            path: ["backInscription"],
            message: "Back inscription is required for this placement",
        });
    }
});
// const orderItemSchema = z.object({
//   productId: z.string(),
//   color: z.custom<ProductColor>(
//     (v) => typeof v === "string" && PRODUCT_COLORS.includes(v as ProductColor),
//     { message: "Invalid color" }
//   ),
//   size: z.custom<ProductSize>(
//     (v) => typeof v === "string" && PRODUCT_SIZES.includes(v as ProductSize),
//     { message: "Invalid size" }
//   ),
//   quantity: z.number().int().min(1),
//   placement: z.custom<InscriptionPlacement>(
//     (v) => v === "Front" || v === "Back" || v === "FrontAndBack",
//     { message: "Invalid placement" }
//   ),
//   inscription: z.string().max(500).optional(),
// });
const createOrderSchema = z.object({
    customer: z.object({
        name: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        address: z.string().min(1),
        country: z.string().min(1),
        state: z.string().optional(),
    }),
    items: z.array(orderItemSchema).min(1),
});
/* ---------- POST /api/orders (public) ---------- */
/**
 * Creates a PENDING order (not paid). Then initializes Paystack.
 * Returns the Paystack authorization_url for the client to redirect to.
 * Order-ID is generated but the order is not considered final until webhook verifies payment.
 */
export const createOrder = asyncHandler(async (req, res) => {
    const body = createOrderSchema.parse(req.body);
    // 1. Compute pricing from DB (never trust client prices)
    const computed = await computeOrder({
        rawItems: body.items.map((i) => ({
            ...i,
            color: i.color,
            size: i.size,
            placement: i.placement,
        })),
        country: body.customer.country,
        state: body.customer.state,
    });
    // 2. Generate Order-ID
    const orderId = await generateOrderId();
    // 3. Create pending order
    const order = await Order.create({
        orderId,
        customer: body.customer,
        items: computed.items,
        subtotal: computed.subtotal,
        shippingFee: computed.shippingFee,
        total: computed.total,
        paid: false,
        status: "Order Placed",
    });
    // 4. Initialize Paystack
    const init = await initializeTransaction({
        email: body.customer.email,
        amountKobo: computed.total * 100, // NGN → kobo
        reference: orderId, // use Order-ID as Paystack reference
        callbackUrl: `${env.CLIENT_URL}/gallery?payment=success`,
    });
    // 5. Save reference
    order.paystackReference = init.reference;
    await order.save();
    res.status(201).json({
        success: true,
        orderId,
        authorizationUrl: init.authorization_url,
        accessCode: init.access_code,
        total: computed.total,
    });
});
/* ---------- GET /api/orders (admin list) ---------- */
export const listOrders = asyncHandler(async (req, res) => {
    const { status, page = "1", limit = "20" } = req.query;
    const filter = {};
    if (status)
        filter.status = status;
    const pageNum = Math.max(1, parseInt(String(page)));
    const limitNum = Math.min(100, Math.max(1, parseInt(String(limit))));
    const [orders, total] = await Promise.all([
        Order.find(filter)
            .sort({ createdAt: -1 })
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum)
            .lean(),
        Order.countDocuments(filter),
    ]);
    res.json({
        success: true,
        count: orders.length,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        orders,
    });
});
/* ---------- GET /api/orders/:id (admin single) ---------- */
export const getOrder = asyncHandler(async (req, res) => {
    const { id } = req.params;
    //   if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid order id");
    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
        throw ApiError.badRequest("Invalid product id");
    }
    const order = await Order.findById(id);
    if (!order)
        throw ApiError.notFound("Order not found");
    res.json({ success: true, order });
});
/* ---------- PATCH /api/orders/:id/status (admin) ---------- */
export const updateOrderStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    //   if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid order id");
    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
        throw ApiError.badRequest("Invalid product id");
    }
    const schema = z.object({
        status: z.enum(ORDER_STATUSES),
        note: z.string().optional(),
    });
    const body = schema.parse(req.body);
    const order = await Order.findById(id);
    if (!order)
        throw ApiError.notFound("Order not found");
    // Enforce forward-only status progression (optional — remove if you want free edits)
    const order_statuses = ["Order Placed", "In Production", "Ready For Delivery", "In Transit", "Delivered"];
    const currentIdx = order_statuses.indexOf(order.status);
    const newIdx = order_statuses.indexOf(body.status);
    if (newIdx < currentIdx) {
        throw ApiError.badRequest(`Cannot move status backward from "${order.status}" to "${body.status}"`);
    }
    order.status = body.status;
    order.statusHistory.push({ status: body.status, at: new Date(), note: body.note });
    await order.save();
    // Fire-and-forget status email
    sendStatusUpdateToCustomer({
        orderId: order.orderId,
        customer: { name: order.customer.name, email: order.customer.email },
        status: body.status,
    }).catch(() => { });
    res.json({ success: true, order });
});
/* ---------- DELETE /api/orders/:id (superAdmin only) ---------- */
export const deleteOrder = asyncHandler(async (req, res) => {
    const { id } = req.params;
    //   if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid order id");
    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
        throw ApiError.badRequest("Invalid product id");
    }
    const order = await Order.findByIdAndDelete(id);
    if (!order)
        throw ApiError.notFound("Order not found");
    res.json({ success: true, message: "Order deleted" });
});
/* ---------- POST /api/orders/:id/fulfill (internal — called by webhook) ---------- */
export async function fulfillPaidOrder(orderId) {
    const order = await Order.findOne({ orderId });
    if (!order)
        return;
    if (order.paid)
        return; // idempotent — already handled
    order.paid = true;
    order.paidAt = new Date();
    await order.save();
    // Send emails (non-blocking)
    sendNewOrderToCompany({
        orderId: order.orderId,
        customer: order.customer,
        items: order.items.map((i) => ({
            productName: i.productName,
            color: i.color,
            size: i.size,
            quantity: i.quantity,
            placement: i.placement,
            //   inscription: i.inscription,
            frontInscription: i.frontInscription,
            backInscription: i.backInscription,
            lineTotal: i.lineTotal,
        })),
        total: order.total,
    }).catch(() => { });
    sendOrderConfirmationToCustomer({
        orderId: order.orderId,
        customer: { name: order.customer.name, email: order.customer.email },
        total: order.total,
    }).catch(() => { });
}
//# sourceMappingURL=order.controller.js.map