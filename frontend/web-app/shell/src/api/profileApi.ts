import type { ProfileForm, UserProfile } from '../model/profile';
import { ValidationError } from './authApi';
import { keycloak } from '../config/keycloak';
import { compressMediaImage } from './mediaApi';
import type { CompressedImageResult, ImageCompressionOptions } from '../utils/imageCompressor';

const API_URL = import.meta.env.VITE_API_URL ?? '';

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