import type { ProfileForm, UserProfile } from '../model/profile';
import { ValidationError } from './authApi';
import { keycloak } from '../config/keycloak';
import { compressMediaImage } from './mediaApi';
import {
    ImageTooLargeError,
    type CompressedImageResult,
    type ImageCompressionOptions,
} from '../utils/imageCompressor';

const API_URL = import.meta.env.VITE_API_URL ?? '';

export const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_AVATAR_BYTES = 2_000_000;
export const AVATAR_TOO_LARGE_MESSAGE = 'The photo must be 2 MB or smaller';
export const AVATAR_INVALID_TYPE_MESSAGE = 'Photo must be a JPEG, PNG, or WebP image';

export const AVATAR_COMPRESSION_OPTIONS: Pick<
    ImageCompressionOptions,
    'maxWidth' | 'maxHeight' | 'maxBytes' | 'maxFallbackBytes'
> = {
    maxWidth: 512,
    maxHeight: 512,
    maxBytes: MAX_AVATAR_BYTES,
    maxFallbackBytes: MAX_AVATAR_BYTES,
};

// The PUT replaces the 5 fields, so we always send all of them; empty text becomes null
const toPayload = (data: ProfileForm) => ({
    fullName: data.fullName.trim(),
    faculty: data.faculty.trim() || null,
    bio: data.bio.trim() || null,
    phone: data.phone.trim() || null,
    avatarUrl: data.avatarUrl.trim() || null,
});

// Renews the token if it expires in the next 30 seconds and builds the Bearer header
// (Front-end Architecture: updateToken(30) + Authorization: Bearer)
async function authHeaders(): Promise<Record<string, string>> {
    await keycloak.updateToken(30);
    return { Authorization: `Bearer ${keycloak.token}` };
}

// GET /api/v1/users/me (UT-96): full profile of the logged-in user
export async function getMyProfile(): Promise<UserProfile> {
    const response = await fetch(`${API_URL}/api/v1/users/me`, {
        headers: await authHeaders(),
    });
    if (!response.ok) {
        throw new Error('Could not load your profile.');
    }
    return response.json();
}

// PUT /api/v1/users/me (UT-96): 400 errors are shown under each field (RFC 9457)
export async function updateMyProfile(data: ProfileForm): Promise<UserProfile> {
    const response = await fetch(`${API_URL}/api/v1/users/me`, {
        method: 'PUT',
        headers: { ...(await authHeaders()), 'Content-Type': 'application/json' },
        body: JSON.stringify(toPayload(data)),
    });

    if (response.ok) return response.json(); // 200 OK

    const problem = await response.json().catch(() => ({}));
    if (response.status === 400) {
        throw new ValidationError(problem.detail ?? 'Request validation failed', problem.errors ?? {});
    }
    throw new Error('Something went wrong. Try again.');
}

// Compresses a user avatar client-side with Wasm (NFR-21, UT-183).
// Upload transport belongs in UT-122 (POST /api/v1/users/me/avatar).
export function compressAvatarImage(
    file: File,
    options?: ImageCompressionOptions,
): Promise<CompressedImageResult> {
    return compressMediaImage(file, options);
}

// POST /api/v1/users/me/avatar (US-28 / UT-122):
// Validates type, compresses client-side with the UT-183 Wasm module (max 512x512, 2 MB),
// and uploads multipart/form-data to the API.
export async function uploadAvatar(
    file: File,
    compressionOptions?: ImageCompressionOptions,
): Promise<UserProfile> {
    if (!(ALLOWED_AVATAR_TYPES as readonly string[]).includes(file.type)) {
        throw new ValidationError(AVATAR_INVALID_TYPE_MESSAGE, { avatar: AVATAR_INVALID_TYPE_MESSAGE });
    }

    let compressedFile: File;
    try {
        const compressed = await compressMediaImage(file, {
            ...AVATAR_COMPRESSION_OPTIONS,
            ...compressionOptions,
        });
        compressedFile = compressed.file;
    } catch (error) {
        if (error instanceof ImageTooLargeError) {
            throw new ValidationError(AVATAR_TOO_LARGE_MESSAGE, { avatar: AVATAR_TOO_LARGE_MESSAGE });
        }
        throw error;
    }

    if (compressedFile.size > MAX_AVATAR_BYTES) {
        throw new ValidationError(AVATAR_TOO_LARGE_MESSAGE, { avatar: AVATAR_TOO_LARGE_MESSAGE });
    }

    const formData = new FormData();
    formData.append('file', compressedFile);

    const response = await fetch(`${API_URL}/api/v1/users/me/avatar`, {
        method: 'POST',
        headers: await authHeaders(),
        body: formData,
    });

    if (response.ok) return response.json(); // 200 OK

    const problem = await response.json().catch(() => ({}));
    if (response.status === 400) {
        const detail = problem.detail ?? AVATAR_INVALID_TYPE_MESSAGE;
        throw new ValidationError(detail, problem.errors ?? { avatar: detail });
    }
    if (response.status === 401) {
        throw new Error('Your session expired. Please sign in again.');
    }
    if (response.status === 503) {
        throw new Error(problem.detail ?? 'Photo storage is temporarily unavailable. Please try again later.');
    }
    throw new Error(problem.detail ?? 'Could not upload photo. Try again.');
}

// DELETE /api/v1/users/me/avatar (US-28 / UT-122): removes the stored avatar and clears avatar_url.
export async function removeAvatar(): Promise<void> {
    const response = await fetch(`${API_URL}/api/v1/users/me/avatar`, {
        method: 'DELETE',
        headers: await authHeaders(),
    });

    if (response.ok) return; // 204 No Content

    const problem = await response.json().catch(() => ({}));
    if (response.status === 401) {
        throw new Error('Your session expired. Please sign in again.');
    }
    throw new Error(problem.detail ?? 'Could not remove photo. Try again.');
}
