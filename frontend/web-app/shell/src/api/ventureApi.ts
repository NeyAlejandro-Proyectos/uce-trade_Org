import { keycloak } from '../config/keycloak';
import {
    calculateCommissionPreview,
    DEFAULT_COMMISSION_PCT,
    FALLBACK_VENTURE_CATEGORIES,
    type Venture,
    type VentureCategory,
    type VentureFormValues,
    type VentureStatus,
} from '../model/venture';
import { ValidationError } from './authApi';

export class ForbiddenError extends Error {}
export class NotFoundError extends Error {}

const API_URL = import.meta.env.VITE_API_URL ?? '';

async function authHeaders(): Promise<Record<string, string>> {
    if (keycloak.authenticated) {
        await keycloak.updateToken(30);
    }
    return keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {};
}

type RawVentureDto = {
    id: string;
    studentId?: string;
    ownerId?: string;
    title: string;
    description?: string | null;
    category?: string | null;
    categoryName?: string | null;
    categoryId?: string | null;
    price: number | string;
    appliedCommissionPct?: number | string | null;
    commissionPct?: number | string | null;
    estimatedNetEarnings?: number | string | null;
    netEarnings?: number | string | null;
    status?: VentureStatus | null;
    createdAt?: string | null;
    updatedAt?: string | null;
};

function normalizeVenture(dto: RawVentureDto, fallbackCommissionPct = DEFAULT_COMMISSION_PCT): Venture {
    const price = Number(dto.price) || 0;
    const rawPct = dto.appliedCommissionPct ?? dto.commissionPct;
    const appliedCommissionPct =
        rawPct !== undefined && rawPct !== null && Number.isFinite(Number(rawPct))
            ? Number(rawPct)
            : fallbackCommissionPct;
    const preview = calculateCommissionPreview(price, appliedCommissionPct);
    const rawNet = dto.estimatedNetEarnings ?? dto.netEarnings;
    const estimatedNetEarnings =
        rawNet !== undefined && rawNet !== null && Number.isFinite(Number(rawNet))
            ? Number(rawNet)
            : preview.netEarnings;

    return {
        id: String(dto.id),
        studentId: dto.studentId ?? dto.ownerId,
        title: dto.title,
        description: dto.description ?? '',
        category: dto.category ?? dto.categoryName ?? 'Other Services',
        categoryId: dto.categoryId ?? null,
        price,
        appliedCommissionPct,
        estimatedNetEarnings,
        status: dto.status ?? 'PENDING',
        createdAt: dto.createdAt ?? null,
        updatedAt: dto.updatedAt ?? null,
    };
}

function extractVentureList(payload: unknown): RawVentureDto[] {
    if (Array.isArray(payload)) {
        return payload as RawVentureDto[];
    }
    if (payload && typeof payload === 'object') {
        const record = payload as Record<string, unknown>;
        if (Array.isArray(record.items)) return record.items as RawVentureDto[];
        if (Array.isArray(record.content)) return record.content as RawVentureDto[];
        if (Array.isArray(record.ventures)) return record.ventures as RawVentureDto[];
    }
    return [];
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

// GET /api/v1/ventures/me (API Spec §3.2 / Postman), with fallback to /api/v1/ventures/my (UT-98)
export async function getMyVentures(): Promise<Venture[]> {
    const headers = await authHeaders();
    let response = await fetch(`${API_URL}/api/v1/ventures/me`, { headers });

    if (response.status === 404) {
        response = await fetch(`${API_URL}/api/v1/ventures/my`, { headers });
    }

    if (!response.ok) {
        await throwApiError(response, 'Could not load your ventures.');
    }

    const body = await response.json();
    return extractVentureList(body).map((item) => normalizeVenture(item));
}

// GET /api/v1/config/commission (API Spec §3.2, FR-37)
export async function getCommissionPercentage(): Promise<number> {
    const headers = await authHeaders();
    const response = await fetch(`${API_URL}/api/v1/config/commission`, { headers });

    if (!response.ok) {
        throw new Error('Could not load platform commission rate.');
    }

    const body = (await response.json()) as Record<string, unknown>;
    const raw =
        body.commissionPercentage ??
        body.commissionPct ??
        body.percentage ??
        body.rate ??
        DEFAULT_COMMISSION_PCT;
    const pct = Number(raw);
    return Number.isFinite(pct) && pct >= 0 && pct <= 100 ? pct : DEFAULT_COMMISSION_PCT;
}

// GET /api/v1/categories (API Spec §3.3); falls back to standard categories if unavailable
export async function getVentureCategories(): Promise<VentureCategory[]> {
    try {
        const response = await fetch(`${API_URL}/api/v1/categories`);
        if (!response.ok) return FALLBACK_VENTURE_CATEGORIES;
        const body = (await response.json()) as { items?: VentureCategory[] } | VentureCategory[];
        const items = Array.isArray(body) ? body : (body.items ?? []);
        return items.length > 0 ? items : FALLBACK_VENTURE_CATEGORIES;
    } catch {
        return FALLBACK_VENTURE_CATEGORIES;
    }
}

function buildVenturePayload(data: VentureFormValues, categories: VentureCategory[]) {
    const trimmedCategory = data.category.trim();
    const matched = categories.find(
        (c) => c.name.toLowerCase() === trimmedCategory.toLowerCase() || c.id === trimmedCategory,
    );
    const hasUuidId = matched && /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(matched.id);

    return {
        title: data.title.trim(),
        description: data.description.trim(),
        category: matched ? matched.name : trimmedCategory,
        ...(hasUuidId ? { categoryId: matched.id } : {}),
        price: Math.round(Number(data.price.trim()) * 100) / 100,
    };
}

// POST /api/v1/ventures (US-05 AC1: creates venture with initial PENDING status)
export async function createVenture(
    data: VentureFormValues,
    categories: VentureCategory[] = FALLBACK_VENTURE_CATEGORIES,
    commissionPct = DEFAULT_COMMISSION_PCT,
): Promise<Venture> {
    const response = await fetch(`${API_URL}/api/v1/ventures`, {
        method: 'POST',
        headers: { ...(await authHeaders()), 'Content-Type': 'application/json' },
        body: JSON.stringify(buildVenturePayload(data, categories)),
    });

    if (!response.ok) {
        await throwApiError(response, 'Could not create the venture. Try again.');
    }

    const dto = (await response.json()) as RawVentureDto;
    return normalizeVenture(dto, commissionPct);
}

// PUT /api/v1/ventures/{id} (US-05 AC3)
export async function updateVenture(
    id: string,
    data: VentureFormValues,
    categories: VentureCategory[] = FALLBACK_VENTURE_CATEGORIES,
    commissionPct = DEFAULT_COMMISSION_PCT,
): Promise<Venture> {
    const response = await fetch(`${API_URL}/api/v1/ventures/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { ...(await authHeaders()), 'Content-Type': 'application/json' },
        body: JSON.stringify(buildVenturePayload(data, categories)),
    });

    if (!response.ok) {
        await throwApiError(response, 'Could not update the venture. Try again.');
    }

    const dto = (await response.json()) as RawVentureDto;
    return normalizeVenture(dto, commissionPct);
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
