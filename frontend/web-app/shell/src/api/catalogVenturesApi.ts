import type { FeaturedVentureItem } from '../model/catalog';

const API_URL = import.meta.env.VITE_API_URL ?? '';

export const CATALOG_PAGE_SIZE = 20;

export interface CatalogVenturesPage {
    items: FeaturedVentureItem[];
    totalElements: number;
    totalPages: number;
    page: number;
    size: number;
}

// GET /api/v1/catalog/ventures (US-07). Public endpoint: it does not send the Authorization
// header, so an expired token cannot cause a 401. The API counts pages from 0.
export async function getCatalogVentures(page: number, signal?: AbortSignal): Promise<CatalogVenturesPage> {
    const response = await fetch(
        `${API_URL}/api/v1/catalog/ventures?page=${page}&size=${CATALOG_PAGE_SIZE}`,
        { headers: { Accept: 'application/json' }, signal },
    );
    if (!response.ok) {
        throw new Error('Could not load the catalog.');
    }
    return (await response.json()) as CatalogVenturesPage;
}