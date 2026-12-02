// adminimport { Schema, model, Document, Model } from "mongoose";
import bcrypt from "bcryptjs";
import { Document, model, Model, Schema } from "mongoose";
const adminSchema = new Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true,
    },
    passwordHash: {
        type: String,
        required: true,
        select: false, // never returned by default
    },
    role: {
        type: String,
        enum: ["admin", "superAdmin"],
        default: "admin",
        required: true,
    },
    name: { type: String, trim: true },
}, { timestamps: true });
adminSchema.statics.hashPassword = async (plain) => {
    const salt = await bcrypt.genSalt(12);
    return bcrypt.hash(plain, salt);
};
adminSchema.methods.comparePassword = async function (plain) {
    return bcrypt.compare(plain, this.passwordHash);
};
export const Admin = model("Admin", adminSchema);
//# sourceMappingURL=Admin.js.map