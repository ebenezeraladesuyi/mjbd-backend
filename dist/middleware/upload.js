import multer from "multer";
import { ApiError } from "../utils/ApiError.js";
const storage = multer.memoryStorage();
export const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024, files: 5 }, // 5MB each, max 5 files
    fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith("image/")) {
            return cb(ApiError.badRequest("Only image files are allowed"));
        }
        cb(null, true);
    },
});
//# sourceMappingURL=upload.js.map