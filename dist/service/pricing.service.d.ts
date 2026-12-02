import type { InscriptionPlacement, ProductColor, ProductSize } from "../types/index.js";
/** Placement surcharge in NGN. Front/Back = base, FrontAndBack = +2000. */
export declare const PLACEMENT_SURCHARGE: Record<InscriptionPlacement, number>;
export interface ResolvedItem {
    productId: string;
    productName: string;
    category: string;
    color: ProductColor;
    size: ProductSize;
    quantity: number;
    placement: InscriptionPlacement;
    frontInscription?: string;
    backInscription?: string;
    unitPrice: number;
    lineTotal: number;
}
export interface ComputedOrder {
    items: ResolvedItem[];
    subtotal: number;
    shippingFee: number;
    total: number;
}
/**
 * Given raw cart items + destination, fetch product prices,
 * apply placement surcharge, fetch shipping fee, return totals.
 */
export declare function computeOrder(params: {
    rawItems: Array<{
        productId: string;
        color: ProductColor;
        size: ProductSize;
        quantity: number;
        placement: InscriptionPlacement;
        frontInscription?: string;
        backInscription?: string;
    }>;
    country: string;
    state?: string;
}): Promise<ComputedOrder>;
//# sourceMappingURL=pricing.service.d.ts.map