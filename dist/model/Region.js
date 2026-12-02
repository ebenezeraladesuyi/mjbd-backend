import { Schema, model, Document } from "mongoose";
const regionSchema = new Schema({
    country: { type: String, required: true, trim: true },
    state: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    active: { type: Boolean, default: true },
}, { timestamps: true });
// One active price per (country, state) — state may be undefined for "flat country" rate
regionSchema.index({ country: 1, state: 1 }, { unique: true, partialFilterExpression: { active: true } });
export const Region = model("Region", regionSchema);
//# sourceMappingURL=Region.js.map