import { keycloak } from '../config/keycloak';
import {
    compressImage,
    type CompressedImageResult,
    type ImageCompressionOptions,
} from '../utils/imageCompressor';

const API_URL = import.meta.env.VITE_API_URL ?? '';

export type MediaUploadPurpose = 'AVATAR' | 'VENTURE_GALLERY';

interface PresignedUploadResponse {
    uploadUrl: string;
    publicUrl: string;
    key: string;
}

export interface UploadedImageResult {
    publicUrl: string;
    key: string;
    compression: CompressedImageResult;
}

async function authHeaders(): Promise<Record<string, string>> {
    if (keycloak.authenticated) {
        await keycloak.updateToken(30);
    }
    return keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {};
}

/**
 * Compresses an image client-side with the Wasm module (NFR-21, UT-183)
 * and uploads the resulting bytes to AWS S3 using a backend-issued presigned URL.
 */
export async function uploadCompressedImageToS3(
    file: File,
    purpose: MediaUploadPurpose,
    options?: ImageCompressionOptions,
): Promise<UploadedImageResult> {
    const compression = await compressImage(file, options);
    const contentType = compression.file.type || 'image/jpeg';

    const presignResponse = await fetch(`${API_URL}/api/v1/media/presign`, {
        method: 'POST',
        headers: {
            ...(await authHeaders()),
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            purpose,
            fileName: compression.file.name,
            contentType,
            sizeBytes: compression.file.size,
        }),
    });

    if (!presignResponse.ok) {
        throw new Error('Could not request an upload URL.');
    }

    const { uploadUrl, publicUrl, key } = (await presignResponse.json()) as PresignedUploadResponse;

    const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': contentType },
        body: compression.file,
    });

    if (!uploadResponse.ok) {
        throw new Error('Could not upload the image to storage.');
    }

    return { publicUrl, key, compression };
}

/** Compresses and uploads a user avatar image before updating the profile. */
export function uploadUserAvatar(
    file: File,
    options?: ImageCompressionOptions,
): Promise<UploadedImageResult> {
    return uploadCompressedImageToS3(file, 'AVATAR', options);
}

/** Compresses and uploads a venture gallery image before attaching it to a venture. */
export function uploadVentureGalleryImage(
    file: File,
    options?: ImageCompressionOptions,
): Promise<UploadedImageResult> {
    return uploadCompressedImageToS3(file, 'VENTURE_GALLERY', options);
}
