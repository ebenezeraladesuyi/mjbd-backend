import { Schema, model, Document } from "mongoose";

export interface IRegion extends Document {
  country: string;     // "Nigeria", "United Kingdom", etc.
  state?: string;      // optional — only for Nigeria (or any country with states)
  price: number;       // NGN
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const regionSchema = new Schema<IRegion>(
  {
    country: { type: String, required: true, trim: true },
    state: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// One active price per (country, state) — state may be undefined for "flat country" rate
regionSchema.index(
  { country: 1, state: 1 },
  { unique: true, partialFilterExpression: { active: true } }
);

export const Region = model<IRegion>("Region", regionSchema);