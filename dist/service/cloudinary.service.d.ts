/**
 * Uploads a Buffer (from multer memory storage) to Cloudinary.
 * Returns the secure URL and public_id (for later deletion).
 */
export declare function uploadImage(buffer: Buffer, folder?: string): Promise<{
    url: string;
    publicId: string;
}>;
export declare function deleteImage(publicId: string): Promise<void>;
/**
 * Extract the Cloudinary public_id from a full secure_url.
 * e.g. https://res.cloudinary.com/demo/image/upload/v123/mjbd/products/abc.jpg
 *   → mjbd/products/abc
 */
export declare function publicIdFromUrl(url: string): string | null;
//# sourceMappingURL=cloudinary.service.d.ts.map