import {
    compressImage,
    type CompressedImageResult,
    type ImageCompressionOptions,
} from '../utils/imageCompressor';

/**
 * Compresses an image client-side with the lazy-loaded Rust/Wasm module (NFR-21, UT-183).
 *
 * Upload transport is intentionally kept out of this helper:
 * user avatar uploads are handled by UT-122 via `POST /api/v1/users/me/avatar`.
 */
export function compressMediaImage(
    file: File,
    options?: ImageCompressionOptions,
): Promise<CompressedImageResult> {
    return compressImage(file, options);
}
