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

function normalizeCommissionSettings(payload: Record<string, unknown>, fallbackPct = 10): CommissionSettings {
    const raw =
        payload.commissionPercentage ??
        payload.commissionPct ??
        payload.percentage ??
        payload.rate ??
        fallbackPct;
    const pct = Number(raw);
    return {
        commissionPercentage: Number.isFinite(pct) ? Math.round(pct * 100) / 100 : fallbackPct,
        updatedAt: typeof payload.updatedAt === 'string' ? payload.updatedAt : null,
    };
}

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

// GET /api/v1/admin/settings/commission (UT-136), with fallback to /api/v1/config/commission (API Spec §3.2)
export async function getCommissionSettings(): Promise<CommissionSettings> {
    const headers = await authHeaders();
    let response = await fetch(`${API_URL}/api/v1/admin/settings/commission`, { headers });

    if (response.status === 404) {
        response = await fetch(`${API_URL}/api/v1/config/commission`, { headers });
    }

    if (!response.ok) {
        await throwCommissionError(response, 'Could not load commission settings.');
    }

    const body = (await response.json()) as Record<string, unknown>;
    return normalizeCommissionSettings(body);
}

// PUT /api/v1/admin/settings/commission (UT-136), with fallback to /api/v1/admin/config/commission (API Spec §3.2)
export async function updateCommissionSettings(percentage: number): Promise<CommissionSettings> {
    const rounded = Math.round(percentage * 100) / 100;
    const headers = { ...(await authHeaders()), 'Content-Type': 'application/json' };
    const payload = JSON.stringify({
        commissionPercentage: rounded,
        percentage: rounded,
    });

    let response = await fetch(`${API_URL}/api/v1/admin/settings/commission`, {
        method: 'PUT',
        headers,
        body: payload,
    });

    if (response.status === 404) {
        response = await fetch(`${API_URL}/api/v1/admin/config/commission`, {
            method: 'PUT',
            headers,
            body: payload,
        });
    }

    if (!response.ok) {
        await throwCommissionError(response, 'Could not update commission settings. Try again.');
    }

    const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    return normalizeCommissionSettings(body, rounded);
}
