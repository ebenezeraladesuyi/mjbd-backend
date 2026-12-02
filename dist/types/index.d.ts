export type AdminRole = "admin" | "superAdmin";
export type ProductCategory = "Round-Neck" | "Polo" | "Hoodie" | "Tracksuit";
export type ProductColor = "White" | "Black" | "Ash" | "Navy" | "Blue" | "Royal Blue" | "Red";
export type ProductSize = "M" | "L" | "XL";
export type InscriptionPlacement = "Front" | "Back" | "FrontAndBack";
export type OrderStatus = "Order Placed" | "In Production" | "Ready For Delivery" | "In Transit" | "Delivered";
export declare const ORDER_STATUSES: OrderStatus[];
export declare const PRODUCT_COLORS: ProductColor[];
export declare const PRODUCT_SIZES: ProductSize[];
/** JWT payload shape after verification */
export interface JwtPayload {
    sub: string;
    role: AdminRole;
    email: string;
}
//# sourceMappingURL=index.d.ts.map