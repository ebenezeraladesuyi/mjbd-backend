import { Document } from "mongoose";
import { type ProductCategory, type ProductColor, type ProductSize } from "../types/index.js";
export interface IProduct extends Document {
    name: string;
    category: ProductCategory;
    basePrice: number;
    colors: ProductColor[];
    sizes: ProductSize[];
    images: string[];
    comingSoon: boolean;
    badge?: "Best Seller" | "New" | null;
    active: boolean;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Product: import("mongoose").Model<IProduct, {}, {}, {}, Document<unknown, {}, IProduct, {}, import("mongoose").DefaultSchemaOptions> & IProduct & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IProduct>;
//# sourceMappingURL=Product.d.ts.map