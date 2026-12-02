import { z } from "zod";
import { Types } from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Region } from "../model/Region.js";
const regionSchema = z.object({
    country: z.string().min(1),
    state: z.string().min(1).optional(),
    price: z.number().min(0),
    active: z.boolean().optional(),
});
const regionUpdateSchema = regionSchema.partial();
/* ---------- Public: GET /api/regions ---------- */
/**
 * Returns all active regions grouped by country.
 * Used by the storefront to compute shipping fee.
 * Query: ?country=Nigeria&state=Lagos  → returns matching price
 */
export const listRegions = asyncHandler(async (req, res) => {
    const { country, state } = req.query;
    if (country) {
        const filter = {
            active: true,
            country: String(country),
        };
        if (state)
            filter.state = String(state);
        const match = await Region.findOne(filter);
        if (!match)
            throw ApiError.notFound("No shipping rate for this location");
        return res.json({ success: true, price: match.price, region: match });
    }
    const regions = await Region.find({ active: true }).sort({ country: 1, state: 1 });
    res.json({ success: true, count: regions.length, regions });
});
/* ---------- SuperAdmin: POST /api/regions ---------- */
export const createRegion = asyncHandler(async (req, res) => {
    const body = regionSchema.parse(req.body);
    const exists = await Region.findOne({
        country: body.country,
        ...(body.state !== undefined && { state: body.state }),
        active: true,
    });
    if (exists)
        throw ApiError.conflict("Active region already exists for this location");
    const region = await Region.create({
        country: body.country,
        price: body.price,
        ...(body.state !== undefined && { state: body.state }),
        ...(body.active !== undefined && { active: body.active }),
    });
    res.status(201).json({ success: true, region });
});
/* ---------- SuperAdmin: PATCH /api/regions/:id ---------- */
export const updateRegion = asyncHandler(async (req, res) => {
    const { id } = req.params;
    //   if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid region id");
    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
        throw ApiError.badRequest("Invalid product id");
    }
    const body = regionUpdateSchema.parse(req.body);
    const region = await Region.findByIdAndUpdate(id, body, {
        new: true,
        runValidators: true,
    });
    if (!region)
        throw ApiError.notFound("Region not found");
    res.json({ success: true, region });
});
/* ---------- SuperAdmin: DELETE /api/regions/:id ---------- */
export const deleteRegion = asyncHandler(async (req, res) => {
    const { id } = req.params;
    //   if (!Types.ObjectId.isValid(id)) throw ApiError.badRequest("Invalid region id");
    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
        throw ApiError.badRequest("Invalid product id");
    }
    const region = await Region.findByIdAndDelete(id);
    if (!region)
        throw ApiError.notFound("Region not found");
    res.json({ success: true, message: "Region deleted" });
});
//# sourceMappingURL=region.controller.js.map