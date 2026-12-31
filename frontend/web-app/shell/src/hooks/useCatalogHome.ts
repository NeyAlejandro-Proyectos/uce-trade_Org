import { useCallback, useEffect, useState } from 'react';
import { getCatalogHome } from '../api/catalogApi';
import type { CatalogHomeResponse } from '../model/catalog';

export interface UseCatalogHomeResult {
    data: CatalogHomeResponse | null;
    loading: boolean;
    error: string | null;
    refetch: () => void;
}

// Fetches public catalog home categories and featured ventures with AbortController cancellation (UT-27).
export function useCatalogHome(): UseCatalogHomeResult {
    const [data, setData] = useState<CatalogHomeResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadToken, setReloadToken] = useState<number>(0);

    useEffect(() => {
        const controller = new AbortController();

        const loadCatalog = async () => {
            try {
                const response = await getCatalogHome(controller.signal);
                if (controller.signal.aborted) return;
                setData(response);
                setError(null);
            } catch (err: unknown) {
                if (controller.signal.aborted) return;
                if (err instanceof Error && err.name === 'AbortError') return;
                if (err instanceof DOMException && err.name === 'AbortError') return;
                const message =
                    err instanceof Error && err.message && !err.message.includes('Failed to fetch')
                        ? err.message
                        : 'Could not reach the server. Please try again.';
                setError(message);
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        void loadCatalog();

        return () => {
            controller.abort();
        };
    }, [reloadToken]);

    const refetch = useCallback(() => {
        setLoading(true);
        setError(null);
        setReloadToken((prev) => prev + 1);
    }, []);

    return { data, loading, error, refetch };
}
