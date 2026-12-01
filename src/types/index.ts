export type AdminRole = "admin" | "superAdmin";

export type ProductCategory = "Round-Neck" | "Polo" | "Hoodie" | "Tracksuit";

export type ProductColor =
  | "White"
  | "Black"
  | "Ash"
  | "Navy"
  | "Blue"
  | "Royal Blue"
  | "Red";

export type ProductSize = "M" | "L" | "XL";

export type InscriptionPlacement = "Front" | "Back" | "FrontAndBack";

export type OrderStatus =
  | "Order Placed"
  | "In Production"
  | "Ready For Delivery"
  | "In Transit"
  | "Delivered";

export const ORDER_STATUSES: OrderStatus[] = [
  "Order Placed",
  "In Production",
  "Ready For Delivery",
  "In Transit",
  "Delivered",
];

export const PRODUCT_COLORS: ProductColor[] = [
  "White",
  "Black",
  "Ash",
  "Navy",
  "Blue",
  "Royal Blue",
  "Red",
];

export const PRODUCT_SIZES: ProductSize[] = ["M", "L", "XL"];

/** JWT payload shape after verification */
export interface JwtPayload {
  sub: string;       // admin _id
  role: AdminRole;
  email: string;
}