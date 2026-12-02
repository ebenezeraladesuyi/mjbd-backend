import { ApiError } from "../utils/ApiError.js";
import { Region } from "../model/Region.js";
import { Product } from "../model/Product.js";
/** Placement surcharge in NGN. Front/Back = base, FrontAndBack = +2000. */
export const PLACEMENT_SURCHARGE = {
    Front: 0,
    Back: 0,
    FrontAndBack: 2000,
};
/**
 * Given raw cart items + destination, fetch product prices,
 * apply placement surcharge, fetch shipping fee, return totals.
 */
export async function computeOrder(params) {
    const items = [];
    for (const raw of params.rawItems) {
        const product = await Product.findOne({ _id: raw.productId, active: true });
        if (!product)
            throw ApiError.badRequest(`Product not found: ${raw.productId}`);
        if (product.comingSoon)
            throw ApiError.badRequest(`Product is coming soon: ${product.name}`);
        const unitPrice = product.basePrice + PLACEMENT_SURCHARGE[raw.placement];
        const lineTotal = unitPrice * raw.quantity;
        items.push({
            productId: product.id,
            productName: product.name,
            category: product.category,
            color: raw.color,
            size: raw.size,
            quantity: raw.quantity,
            placement: raw.placement,
            //   inscription: raw.inscription ?? "",
            frontInscription: raw.frontInscription ?? "",
            backInscription: raw.backInscription ?? "",
            unitPrice,
            lineTotal,
        });
    }
    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const region = await Region.findOne({
        country: params.country,
        ...(params.state ? { state: params.state } : {}),
        active: true,
    });
    if (!region) {
        throw ApiError.badRequest(`No shipping rate configured for ${params.country}${params.state ? ` / ${params.state}` : ""}`);
    }
    const shippingFee = region.price;
    const total = subtotal + shippingFee;
    return { items, subtotal, shippingFee, total };
}
//# sourceMappingURL=pricing.service.js.map