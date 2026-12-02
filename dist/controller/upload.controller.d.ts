/**
 * POST /api/upload
 * Body: multipart/form-data with `files` (1–5 images)
 * Auth: admin or superAdmin
 * Returns: [{ url, publicId }]
 */
export declare const uploadImages: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
//# sourceMappingURL=upload.controller.d.ts.map