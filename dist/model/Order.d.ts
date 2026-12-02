import { Document, Types } from "mongoose";
import { type InscriptionPlacement, type OrderStatus, type ProductColor, type ProductSize } from "../types/index.js";
export interface IOrderItem {
    productId: Types.ObjectId;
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
export interface IStatusEvent {
    status: OrderStatus;
    at: Date;
    note?: string;
}
export interface IOrder extends Document {
    orderId: string;
    customer: {
        name: string;
        email: string;
        phone: string;
        address: string;
        country: string;
        state?: string;
    };
    items: IOrderItem[];
    subtotal: number;
    shippingFee: number;
    total: number;
    currency: "NGN";
    paystackReference?: string;
    paid: boolean;
    paidAt?: Date;
    status: OrderStatus;
    statusHistory: IStatusEvent[];
    createdAt: Date;
    updatedAt: Date;
}
export declare const Order: import("mongoose").Model<IOrder, {}, {}, {}, Document<unknown, {}, IOrder, {}, import("mongoose").DefaultSchemaOptions> & IOrder & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IOrder>;
//# sourceMappingURL=Order.d.ts.map