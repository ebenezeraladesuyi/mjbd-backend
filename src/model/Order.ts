import { Schema, model, Document, Types } from "mongoose";
import { ORDER_STATUSES, type InscriptionPlacement, type OrderStatus, type ProductColor, type ProductSize } from "../types/index.js";

export interface IOrderItem {
  productId: Types.ObjectId;
  productName: string;
  category: string;
  color: ProductColor;
  size: ProductSize;
  quantity: number;
  placement: InscriptionPlacement; 
//   inscription?: string;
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
  orderId: string;              // MJBD-YYYY-######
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

const orderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    category: { type: String, required: true },
    color: { type: String, required: true },
    size: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    placement: {
        type: String,
        enum: ["Front", "Back", "FrontAndBack"],
        required: true,
    },
    // inscription: { type: String, default: "" },
    frontInscription: { type: String, default: "" },
    backInscription:  { type: String, default: "" },
    unitPrice: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const statusEventSchema = new Schema<IStatusEvent>(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    at: { type: Date, default: Date.now },
    note: { type: String },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true, lowercase: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      country: { type: String, required: true },
      state: { type: String },
    },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "NGN" },
    paystackReference: { type: String, index: true },
    paid: { type: Boolean, default: false },
    paidAt: { type: Date },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "Order Placed",
    },
    statusHistory: {
      type: [statusEventSchema],
      default: () => [{ status: "Order Placed", at: new Date() }],
    },
  },
  { timestamps: true }
);

orderSchema.index({ "customer.email": 1 });
orderSchema.index({ createdAt: -1 });

export const Order = model<IOrder>("Order", orderSchema);