import type {
    CatalogHomeResponse,
    CatalogVenturesParams,
    CatalogVenturesResponse,
    CategoriesResponse,
    SearchSuggestResponse,
} from '../model/catalog';

const API_URL = import.meta.env.VITE_API_URL ?? '';

async function readJsonObject(response: Response): Promise<Record<string, unknown>> {
    const raw: unknown = await response.json();
    return typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
}

async function throwCatalogError(response: Response, fallbackMessage: string): Promise<never> {
    const raw: unknown = await response.json().catch(() => null);
    const problem =
        typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
    const detail =
        typeof problem.detail === 'string'
            ? problem.detail
            : typeof problem.message === 'string'
              ? problem.message
              : undefined;
    throw new Error(detail ?? fallbackMessage);
}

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
        await throwCatalogError(response, 'Could not load catalog home data. Please try again.');
    }

    const body = (await readJsonObject(response)) as Partial<CatalogHomeResponse>;

    return {
        categories: Array.isArray(body.categories) ? body.categories : [],
        featured: Array.isArray(body.featured) ? body.featured : [],
    };
}

// Public paginated catalog listing with optional category/search filters (UT-29, US-08).
export async function getCatalogVentures(
    params: CatalogVenturesParams,
    signal?: AbortSignal,
): Promise<CatalogVenturesResponse> {
    const query = new URLSearchParams();
    const safePage = Number.isInteger(params.page) && (params.page ?? 0) >= 0 ? (params.page as number) : 0;
    const safeSize = Number.isInteger(params.size) && (params.size ?? 0) > 0 ? (params.size as number) : 20;

    query.set('page', String(safePage));
    query.set('size', String(safeSize));

    const trimmedCategoryId = params.categoryId?.trim();
    if (trimmedCategoryId) {
        query.set('categoryId', trimmedCategoryId);
    }

    const trimmedQ = params.q?.trim();
    if (trimmedQ) {
        query.set('q', trimmedQ);
    }

    const response = await fetch(`${API_URL}/api/v1/catalog/ventures?${query.toString()}`, {
        method: 'GET',
        headers: {
            Accept: 'application/json',
        },
        signal,
    });

    if (!response.ok) {
        await throwCatalogError(response, 'Could not load ventures. Please try again.');
    }

    const body = (await readJsonObject(response)) as Partial<CatalogVenturesResponse>;

    return {
        page: typeof body.page === 'number' ? body.page : safePage,
        size: typeof body.size === 'number' ? body.size : safeSize,
        totalElements: typeof body.totalElements === 'number' ? body.totalElements : 0,
        totalPages: typeof body.totalPages === 'number' ? body.totalPages : 0,
        items: Array.isArray(body.items) ? body.items : [],
    };
}

// Public predictive search suggestions endpoint (UT-29, US-08).
// Caller must only invoke when trimmed query length is between 2 and 100 characters.
export async function getSearchSuggest(
    q: string,
    signal?: AbortSignal,
): Promise<SearchSuggestResponse> {
    const trimmed = q.trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
        return { query: trimmed, suggestions: [] };
    }

    const query = new URLSearchParams({ q: trimmed });
    const response = await fetch(`${API_URL}/api/v1/search/suggest?${query.toString()}`, {
        method: 'GET',
        headers: {
            Accept: 'application/json',
        },
        signal,
    });

    if (!response.ok) {
        await throwCatalogError(response, 'Could not load search suggestions.');
    }

    const body = (await readJsonObject(response)) as Partial<SearchSuggestResponse>;

    return {
        query: typeof body.query === 'string' ? body.query : trimmed,
        suggestions: Array.isArray(body.suggestions) ? body.suggestions : [],
    };
}

// Public categories list endpoint (UT-29, US-08).
export async function getCategories(signal?: AbortSignal): Promise<CategoriesResponse> {
    const response = await fetch(`${API_URL}/api/v1/categories`, {
        method: 'GET',
        headers: {
            Accept: 'application/json',
        },
        signal,
    });

    if (!response.ok) {
        await throwCatalogError(response, 'Could not load categories.');
    }

    const body = (await readJsonObject(response)) as Partial<CategoriesResponse>;

    return {
        items: Array.isArray(body.items) ? body.items : [],
    };
}
