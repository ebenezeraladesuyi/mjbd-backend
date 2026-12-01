import { cloudinary } from "../config/cloudinary.js";

/**
 * Uploads a Buffer (from multer memory storage) to Cloudinary.
 * Returns the secure URL and public_id (for later deletion).
 */
export async function uploadImage(
  buffer: Buffer,
  folder = "mjbd/products"
): Promise<{ url: string; publicId: string }> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (err, result) => {
        if (err || !result) return reject(err ?? new Error("Cloudinary upload failed"));
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

/**
 * Extract the Cloudinary public_id from a full secure_url.
 * e.g. https://res.cloudinary.com/demo/image/upload/v123/mjbd/products/abc.jpg
 *   → mjbd/products/abc
 */
export function publicIdFromUrl(url: string): string | null {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?$/);
  return match?.[1] ?? null;
}
