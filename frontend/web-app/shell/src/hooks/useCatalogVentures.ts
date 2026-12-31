import { useCallback, useEffect, useState } from 'react';
import { getCatalogVentures } from '../api/catalogApi';
import type { CatalogVenturesParams, CatalogVenturesResponse } from '../model/catalog';

const DEFAULT_PAGE_SIZE = 20;

export interface UseCatalogVenturesResult {
    data: CatalogVenturesResponse | null;
    loading: boolean;
    error: string | null;
    refetch: () => void;
}

// Fetches paginated catalog ventures with AbortController cancellation (UT-29, US-08).
export function useCatalogVentures(params: CatalogVenturesParams): UseCatalogVenturesResult {
    const page = Number.isInteger(params.page) && (params.page ?? 0) >= 0 ? (params.page as number) : 0;
    const size = Number.isInteger(params.size) && (params.size ?? 0) > 0 ? (params.size as number) : DEFAULT_PAGE_SIZE;
    const categoryId = params.categoryId?.trim() || undefined;
    const q = params.q?.trim() || undefined;
    const requestKey = `${page}|${size}|${categoryId ?? ''}|${q ?? ''}`;

    const [reloadToken, setReloadToken] = useState(0);
    const [state, setState] = useState<{
        completedKey: string;
        data: CatalogVenturesResponse | null;
        error: string | null;
    }>({
        completedKey: '',
        data: null,
        error: null,
    });

    const fullKey = `${requestKey}|${reloadToken}`;

    useEffect(() => {
        const controller = new AbortController();

        const loadVentures = async () => {
            try {
                const response = await getCatalogVentures({ page, size, categoryId, q }, controller.signal);
                if (controller.signal.aborted) return;
                setState({
                    completedKey: fullKey,
                    data: response,
                    error: null,
                });
            } catch (err: unknown) {
                if (controller.signal.aborted) return;
                if (err instanceof Error && err.name === 'AbortError') return;
                if (err instanceof DOMException && err.name === 'AbortError') return;
                const message =
                    err instanceof Error && err.message && !err.message.includes('Failed to fetch')
                        ? err.message
                        : 'Could not reach the server. Please try again.';
                setState({
                    completedKey: fullKey,
                    data: null,
                    error: message,
                });
            }
        };

        void loadVentures();

        return () => {
            controller.abort();
        };
    }, [categoryId, fullKey, page, q, size]);

    const refetch = useCallback(() => {
        setReloadToken((prev) => prev + 1);
    }, []);

    const loading = state.completedKey !== fullKey;

    return {
        data: state.data,
        loading,
        error: loading ? null : state.error,
        refetch,
    };
}
