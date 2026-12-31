import type { CatalogHomeResponse } from '../model/catalog';

const API_URL = import.meta.env.VITE_API_URL ?? '';

// Public catalog home endpoint (UT-27, US-06): no Authorization header required.
export async function getCatalogHome(signal?: AbortSignal): Promise<CatalogHomeResponse> {
    const response = await fetch(`${API_URL}/api/v1/catalog/home`, {
        method: 'GET',
        headers: {
            Accept: 'application/json',
        },
        signal,
    });

    if (!response.ok) {
        const raw: unknown = await response.json().catch(() => null);
        const problem =
            typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
        const detail =
            typeof problem.detail === 'string'
                ? problem.detail
                : typeof problem.message === 'string'
                  ? problem.message
                  : undefined;
        throw new Error(detail ?? 'Could not load catalog home data. Please try again.');
    }

    const rawBody: unknown = await response.json();
    const body =
        typeof rawBody === 'object' && rawBody !== null
            ? (rawBody as Partial<CatalogHomeResponse>)
            : {};

    return {
        categories: Array.isArray(body.categories) ? body.categories : [],
        featured: Array.isArray(body.featured) ? body.featured : [],
    };
}
