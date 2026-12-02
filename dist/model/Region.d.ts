import { Document } from "mongoose";
export interface IRegion extends Document {
    country: string;
    state?: string;
    price: number;
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Region: import("mongoose").Model<IRegion, {}, {}, {}, Document<unknown, {}, IRegion, {}, import("mongoose").DefaultSchemaOptions> & IRegion & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IRegion>;
//# sourceMappingURL=Region.d.ts.map