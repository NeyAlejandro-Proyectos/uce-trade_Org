import { keycloak } from '../config/keycloak';
import type { ModerationDecision, PendingVenture } from '../model/adminModeration';

const API_URL = import.meta.env.VITE_API_URL ?? '';

async function authHeaders(): Promise<Record<string, string>> {
    if (keycloak.authenticated) {
        await keycloak.updateToken(30);
    }
    return keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {};
}

type RawPendingVentureDto = {
    id: string;
    title: string;
    description?: string | null;
    category?: string | null;
    categoryName?: string | null;
    price: number | string;
    status?: 'PENDING' | 'APPROVED' | 'REJECTED' | null;
    studentName?: string | null;
    ownerName?: string | null;
    studentEmail?: string | null;
    ownerEmail?: string | null;
    createdAt?: string | null;
};

function normalizePendingVenture(dto: RawPendingVentureDto): PendingVenture {
    return {
        id: String(dto.id),
        title: dto.title,
        description: dto.description ?? '',
        category: dto.category ?? dto.categoryName ?? 'General',
        price: Number(dto.price) || 0,
        status: dto.status ?? 'PENDING',
        studentName: dto.studentName ?? dto.ownerName ?? null,
        studentEmail: dto.studentEmail ?? dto.ownerEmail ?? null,
        createdAt: dto.createdAt ?? null,
    };
}

function extractList(payload: unknown): RawPendingVentureDto[] {
    if (Array.isArray(payload)) return payload as RawPendingVentureDto[];
    if (payload && typeof payload === 'object') {
        const record = payload as Record<string, unknown>;
        if (Array.isArray(record.items)) return record.items as RawPendingVentureDto[];
        if (Array.isArray(record.content)) return record.content as RawPendingVentureDto[];
        if (Array.isArray(record.ventures)) return record.ventures as RawPendingVentureDto[];
    }
    return [];
}

async function throwModerationError(response: Response, fallback: string): Promise<never> {
    const problem = await response.json().catch(() => ({}));
    const detail = (problem.detail ?? problem.message) as string | undefined;

    if (response.status === 403) {
        throw new Error(detail ?? 'Administrator permissions (UCE_ADMIN) are required to review ventures.');
    }
    if (response.status === 404) {
        throw new Error(detail ?? 'This venture no longer exists.');
    }
    if (response.status === 409) {
        throw new Error(detail ?? 'This venture has already been reviewed.');
    }
    throw new Error(detail ?? fallback);
}

// GET /api/v1/admin/ventures/pending (API Spec §3.2 / Postman), with fallback to ?status=PENDING (UT-140)
export async function getPendingVentures(): Promise<PendingVenture[]> {
    const headers = await authHeaders();
    let response = await fetch(`${API_URL}/api/v1/admin/ventures/pending`, { headers });

    if (response.status === 404) {
        response = await fetch(`${API_URL}/api/v1/admin/ventures?status=PENDING`, { headers });
    }

    if (!response.ok) {
        await throwModerationError(response, 'Could not load pending ventures.');
    }

    const body = await response.json();
    return extractList(body).map(normalizePendingVenture);
}

// PATCH /api/v1/admin/ventures/{id}/status (API Spec §3.2 / Postman / UT-140)
export async function reviewPendingVenture(
    id: string,
    status: ModerationDecision,
    reason?: string,
): Promise<void> {
    const trimmedReason = reason?.trim();
    const response = await fetch(`${API_URL}/api/v1/admin/ventures/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        headers: { ...(await authHeaders()), 'Content-Type': 'application/json' },
        body: JSON.stringify({
            status,
            ...(trimmedReason ? { reason: trimmedReason } : {}),
        }),
    });

    if (!response.ok) {
        await throwModerationError(response, 'Could not update the venture status. Try again.');
    }
}
