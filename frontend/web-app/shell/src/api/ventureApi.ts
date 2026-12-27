import { keycloak } from '../config/keycloak';
import {
    calculateCommissionPreview,
    DEFAULT_COMMISSION_PCT,
    getCategoryNameById,
    type Venture,
    type VentureFormValues,
    type VentureStatus,
} from '../model/venture';
import { ValidationError } from './authApi';
import { uploadVentureGalleryImage, type UploadedImageResult } from './mediaApi';
import type { ImageCompressionOptions } from '../utils/imageCompressor';

export class ForbiddenError extends Error {}
export class NotFoundError extends Error {}

const API_URL = import.meta.env.VITE_API_URL ?? '';

async function authHeaders(): Promise<Record<string, string>> {
    if (keycloak.authenticated) {
        await keycloak.updateToken(30);
    }
    return keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {};
}

// Exact VentureResponse DTO returned by VentureController (UT-98)
type VentureResponseDto = {
    id: string;
    studentId: string;
    categoryId: string;
    title: string;
    description: string;
    price: number | string;
    appliedCommissionPct: number | string;
    estimatedNetEarnings: number | string;
    status: VentureStatus;
    rejectionReason?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
};

// Exact MyVenturesResponse DTO returned by GET /api/v1/ventures/me
type MyVenturesResponseDto = {
    items: VentureResponseDto[];
};

// Exact CommissionResponse DTO returned by GET /api/v1/config/commission
type CommissionResponseDto = {
    commissionPct: number | string;
};

function mapVentureResponse(dto: VentureResponseDto, fallbackCommissionPct = DEFAULT_COMMISSION_PCT): Venture {
    const price = Number(dto.price) || 0;
    const appliedCommissionPct = Number.isFinite(Number(dto.appliedCommissionPct))
        ? Number(dto.appliedCommissionPct)
        : fallbackCommissionPct;
    const estimatedNetEarnings = Number.isFinite(Number(dto.estimatedNetEarnings))
        ? Number(dto.estimatedNetEarnings)
        : calculateCommissionPreview(price, appliedCommissionPct).netEarnings;

    return {
        id: dto.id,
        studentId: dto.studentId,
        categoryId: dto.categoryId,
        category: getCategoryNameById(dto.categoryId),
        title: dto.title,
        description: dto.description ?? '',
        price,
        appliedCommissionPct,
        estimatedNetEarnings,
        status: dto.status ?? 'PENDING',
        rejectionReason: dto.rejectionReason ?? null,
        createdAt: dto.createdAt ?? null,
        updatedAt: dto.updatedAt ?? null,
    };
}

async function throwApiError(response: Response, defaultMessage: string): Promise<never> {
    const problem = await response.json().catch(() => ({}));
    const detail = (problem.detail ?? problem.message) as string | undefined;

    if (response.status === 400) {
        throw new ValidationError(detail ?? 'Request validation failed', problem.errors ?? {});
    }
    if (response.status === 403) {
        throw new ForbiddenError(detail ?? 'You do not have permission to manage this venture.');
    }
    if (response.status === 404) {
        throw new NotFoundError(detail ?? 'The requested venture was not found.');
    }
    throw new Error(detail ?? defaultMessage);
}

// GET /api/v1/ventures/me (API Spec §3.2 / VentureController)
export async function getMyVentures(): Promise<Venture[]> {
    const response = await fetch(`${API_URL}/api/v1/ventures/me`, {
        headers: await authHeaders(),
    });

    if (!response.ok) {
        await throwApiError(response, 'Could not load your ventures.');
    }

    const body = (await response.json()) as MyVenturesResponseDto;
    return (body.items ?? []).map((item) => mapVentureResponse(item));
}

// GET /api/v1/config/commission (API Spec §3.2 / CommissionController)
export async function getCommissionPercentage(): Promise<number> {
    const response = await fetch(`${API_URL}/api/v1/config/commission`, {
        headers: await authHeaders(),
    });

    if (!response.ok) {
        throw new Error('Could not load platform commission rate.');
    }

    const body = (await response.json()) as CommissionResponseDto;
    const pct = Number(body.commissionPct);
    return Number.isFinite(pct) && pct >= 0 && pct <= 100 ? pct : DEFAULT_COMMISSION_PCT;
}

// Exact VentureRequest DTO expected by POST /api/v1/ventures and PUT /api/v1/ventures/{id}
function toVentureRequest(data: VentureFormValues) {
    return {
        categoryId: data.categoryId.trim(),
        title: data.title.trim(),
        description: data.description.trim(),
        price: Math.round(Number(data.price.trim()) * 100) / 100,
    };
}

// POST /api/v1/ventures (US-05 AC1: creates venture with initial PENDING status)
export async function createVenture(
    data: VentureFormValues,
    commissionPct = DEFAULT_COMMISSION_PCT,
): Promise<Venture> {
    const response = await fetch(`${API_URL}/api/v1/ventures`, {
        method: 'POST',
        headers: { ...(await authHeaders()), 'Content-Type': 'application/json' },
        body: JSON.stringify(toVentureRequest(data)),
    });

    if (!response.ok) {
        await throwApiError(response, 'Could not create the venture. Try again.');
    }

    const dto = (await response.json()) as VentureResponseDto;
    return mapVentureResponse(dto, commissionPct);
}

// PUT /api/v1/ventures/{id} (US-05 AC3)
export async function updateVenture(
    id: string,
    data: VentureFormValues,
    commissionPct = DEFAULT_COMMISSION_PCT,
): Promise<Venture> {
    const response = await fetch(`${API_URL}/api/v1/ventures/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { ...(await authHeaders()), 'Content-Type': 'application/json' },
        body: JSON.stringify(toVentureRequest(data)),
    });

    if (!response.ok) {
        await throwApiError(response, 'Could not update the venture. Try again.');
    }

    const dto = (await response.json()) as VentureResponseDto;
    return mapVentureResponse(dto, commissionPct);
}

// DELETE /api/v1/ventures/{id} (US-05 AC3, soft delete NFR-05)
export async function deleteVenture(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/v1/ventures/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: await authHeaders(),
    });

    if (!response.ok) {
        await throwApiError(response, 'Could not delete the venture. Try again.');
    }
}

// Compresses a venture gallery image client-side with Wasm (NFR-21, UT-183) before uploading to AWS S3.
export function uploadVentureImage(
    file: File,
    options?: ImageCompressionOptions,
): Promise<UploadedImageResult> {
    return uploadVentureGalleryImage(file, options);
}
