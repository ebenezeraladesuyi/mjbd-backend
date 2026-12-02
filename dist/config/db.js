// import mongoose from "mongoose";
// const uri = process.env.MONGOOSE_DB as string
// // console.log("uri", uri)
// const connectDB = async () => {
//     try {
//         await mongoose.connect(uri)
//         console.log("MONGODB connected to server")
//     } catch (error) {
//         console.error("MONGODB connection failed", error)
//         process.exit(1)
//     }
// }
// export default connectDB;
import mongoose from "mongoose";
import { logger } from "../utils/logger.js";
import { env } from "./env.js";
export async function connectDB() {
    try {
        mongoose.set("strictQuery", true);
        await mongoose.connect(env.MONGO_URI);
        logger.info(`✅ MongoDB connected: ${mongoose.connection.name}`);
        mongoose.connection.on("disconnected", () => logger.warn("⚠️  MongoDB disconnected"));
        mongoose.connection.on("reconnected", () => logger.info("🔁 MongoDB reconnected"));
    }
    catch (err) {
        logger.error("❌ MongoDB connection failed", err);
        process.exit(1);
    }
}
//# sourceMappingURL=db.js.map