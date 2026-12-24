/**
 * Client-side image upload helper.
 *
 * Reads a File as a data URL and posts it to POST /api/uploads/image,
 * which uploads the bytes to ImgBB and returns the hosted URL. Only that
 * URL is ever persisted (batches, profile) - never the raw bytes, and
 * never the ImgBB key, which exists only on the server.
 *
 * Validation mirrors the server (services/imgbb.js) so obviously bad
 * files fail instantly without a round trip.
 */
import { api } from "@/lib/api";

/** Mirror of the server's byte cap. */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/** Mirror of the server's accepted mime types. */
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
] as const;

/** Upload-specific failure with an honest, user-facing message. */
export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadError";
  }
}

/** Validate a picked file against the shared rules (throws UploadError). */
export function assertImageFile(file: File): void {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    throw new UploadError("Choose a JPEG, PNG, WebP, GIF or AVIF image.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new UploadError("Image must be 10MB or smaller.");
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new UploadError("Could not read the selected file."));
    reader.readAsDataURL(file);
  });
}

/**
 * Upload a File through the backend and return the ImgBB URL.
 * @throws {UploadError} validation or upload failure (server message kept)
 */
export async function uploadImage(file: File): Promise<string> {
  assertImageFile(file);
  const dataUrl = await fileToDataUrl(file);
  try {
    const { url } = await api.post<{ url?: string }>("/uploads/image", {
      image: dataUrl,
    });
    if (!url) throw new UploadError("Upload failed — no URL was returned.");
    return url;
  } catch (err) {
    // Keep the server's real message (or the local UploadError as-is).
    if (err instanceof UploadError) throw err;
    if (err instanceof Error && err.message) throw new UploadError(err.message);
    throw new UploadError("Upload failed. Please try again.");
  }
}
