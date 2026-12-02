import { ApiError } from "../utils/ApiError.js";
import { Region } from "../model/Region.js";
import type { InscriptionPlacement, ProductColor, ProductSize } from "../types/index.js";
import { Product } from "../model/Product.js";

/** Placement surcharge in NGN. Front/Back = base, FrontAndBack = +2000. */
export const PLACEMENT_SURCHARGE: Record<InscriptionPlacement, number> = {
  Front: 0,
  Back: 0,
  FrontAndBack: 2000,
};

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
//   inscription?: string;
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
export async function computeOrder(params: {
  rawItems: Array<{
    productId: string;
    color: ProductColor;
    size: ProductSize;
    quantity: number;
    placement: InscriptionPlacement;
    frontInscription?: string;
    backInscription?: string;
    // inscription?: string;
  }>;
  country: string;
  state?: string;
}): Promise<ComputedOrder> {
  const items: ResolvedItem[] = [];

  for (const raw of params.rawItems) {
    const product = await Product.findOne({ _id: raw.productId, active: true });
    if (!product) throw ApiError.badRequest(`Product not found: ${raw.productId}`);
    if (product.comingSoon) throw ApiError.badRequest(`Product is coming soon: ${product.name}`);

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
    throw ApiError.badRequest(
      `No shipping rate configured for ${params.country}${params.state ? ` / ${params.state}` : ""}`
    );
  }

  const shippingFee = region.price;
  const total = subtotal + shippingFee;

  return { items, subtotal, shippingFee, total };
}