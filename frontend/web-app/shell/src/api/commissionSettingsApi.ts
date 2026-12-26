import { keycloak } from '../config/keycloak';
import type { CommissionSettings } from '../model/commissionSettings';
import { ValidationError } from './authApi';

const API_URL = import.meta.env.VITE_API_URL ?? '';

async function authHeaders(): Promise<Record<string, string>> {
    if (keycloak.authenticated) {
        await keycloak.updateToken(30);
    }
    return keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {};
}

// Exact CommissionResponse DTO returned by CommissionController (UT-98)
type CommissionResponseDto = {
    commissionPct: number | string;
    updatedAt?: string | null;
};

async function throwCommissionError(response: Response, fallback: string): Promise<never> {
    const problem = await response.json().catch(() => ({}));
    const detail = (problem.detail ?? problem.message) as string | undefined;

    if (response.status === 400) {
        throw new ValidationError(detail ?? 'Commission percentage must be between 0 and 100.', problem.errors ?? {});
    }
    if (response.status === 403) {
        throw new Error(detail ?? 'Administrator permissions (UCE_ADMIN) are required to edit commission settings.');
    }
    throw new Error(detail ?? fallback);
}

// GET /api/v1/config/commission (API Spec §3.2 / Postman / CommissionController)
export async function getCommissionSettings(): Promise<CommissionSettings> {
    const response = await fetch(`${API_URL}/api/v1/config/commission`, {
        headers: await authHeaders(),
    });

    if (!response.ok) {
        await throwCommissionError(response, 'Could not load commission settings.');
    }

    const body = (await response.json()) as CommissionResponseDto;
    const pct = Number(body.commissionPct);
    return {
        commissionPercentage: Number.isFinite(pct) ? Math.round(pct * 100) / 100 : 0,
        updatedAt: typeof body.updatedAt === 'string' ? body.updatedAt : null,
    };
}

// PUT /api/v1/admin/config/commission (API Spec §3.2 / Postman)
export async function updateCommissionSettings(percentage: number): Promise<CommissionSettings> {
    const rounded = Math.round(percentage * 100) / 100;
    const response = await fetch(`${API_URL}/api/v1/admin/config/commission`, {
        method: 'PUT',
        headers: { ...(await authHeaders()), 'Content-Type': 'application/json' },
        body: JSON.stringify({ commissionPct: rounded }),
    });

    if (!response.ok) {
        await throwCommissionError(response, 'Could not update commission settings. Try again.');
    }

    const body = (await response.json().catch(() => ({}))) as Partial<CommissionResponseDto>;
    const pct = body.commissionPct !== undefined ? Number(body.commissionPct) : rounded;
    return {
        commissionPercentage: Number.isFinite(pct) ? Math.round(pct * 100) / 100 : rounded,
        updatedAt: typeof body.updatedAt === 'string' ? body.updatedAt : null,
    };
}
