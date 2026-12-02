import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadImage } from "../service/cloudinary.service.js";
/**
 * POST /api/upload
 * Body: multipart/form-data with `files` (1–5 images)
 * Auth: admin or superAdmin
 * Returns: [{ url, publicId }]
 */
export const uploadImages = asyncHandler(async (req, res) => {
    const files = req.files;
    if (!files || files.length === 0) {
        throw ApiError.badRequest("No files uploaded");
    }
    const results = await Promise.all(files.map((f) => uploadImage(f.buffer)));
    res.status(201).json({ success: true, images: results });
});
//# sourceMappingURL=upload.controller.js.map