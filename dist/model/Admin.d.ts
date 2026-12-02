import { Document, Model } from "mongoose";
import type { AdminRole } from "../types/index.js";
export interface IAdmin extends Document {
    email: string;
    passwordHash: string;
    role: AdminRole;
    name?: string;
    createdAt: Date;
    updatedAt: Date;
    comparePassword(plain: string): Promise<boolean>;
}
interface IAdminModel extends Model<IAdmin> {
    hashPassword(plain: string): Promise<string>;
}
export declare const Admin: IAdminModel;
export {};
//# sourceMappingURL=Admin.d.ts.map