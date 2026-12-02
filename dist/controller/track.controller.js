import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Order } from "../model/Order.js";
/**
 * GET /api/track/:orderId
 * Public tracking by Order-ID. Returns status timeline + shipping info.
 * Only returns paid orders (security — no peeking at unpaid orders).
 */
// export const trackOrder = asyncHandler(async (req: Request, res: Response) => {
//   const { orderId } = req.params;
//   const order = await Order.findOne({ orderId, paid: true }).select(
//     "orderId customer.name customer.country customer.state status statusHistory items.productName items.category items.color items.size items.quantity items.placement total createdAt"
//   );
//   if (!order) throw ApiError.notFound("Order not found or not yet paid");
//   res.json({
//     success: true,
//     orderId: order.orderId,
//     status: order.status,
//     statusHistory: order.statusHistory,
//     customer: { name: order.customer.name, country: order.customer.country, state: order.customer.state },
//     items: order.items,
//     total: order.total,
//     placedAt: order.createdAt,
//   });
// });
export const trackOrder = asyncHandler(async (req, res) => {
    const orderId = String(req.params.orderId ?? "");
    if (!orderId)
        throw ApiError.badRequest("Order ID is required");
    //   const order = await Order.findOne({ orderId, paid: true }).select(
    //     "orderId customer.name customer.country customer.state status statusHistory items.productName items.category items.color items.size items.quantity items.placement total createdAt"
    //   );
    const order = await Order.findOne({ orderId, paid: true }).select("orderId customer.name customer.country customer.state status statusHistory items.productName items.category items.color items.size items.quantity items.placement items.frontInscription items.backInscription total createdAt");
    if (!order)
        throw ApiError.notFound("Order not found or not yet paid");
    res.json({
        success: true,
        orderId: order.orderId,
        status: order.status,
        statusHistory: order.statusHistory,
        customer: {
            name: order.customer.name,
            country: order.customer.country,
            state: order.customer.state,
        },
        items: order.items,
        total: order.total,
        placedAt: order.createdAt,
    });
});
//# sourceMappingURL=track.controller.js.map