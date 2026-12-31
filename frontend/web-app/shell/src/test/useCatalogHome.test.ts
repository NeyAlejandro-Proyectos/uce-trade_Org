// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as catalogApi from '../api/catalogApi';
import { useCatalogHome } from '../hooks/useCatalogHome';
import type { CatalogHomeResponse } from '../model/catalog';

const SAMPLE_RESPONSE: CatalogHomeResponse = {
    categories: [{ id: 'c1', name: 'Tutoring', slug: 'tutoring', iconUrl: null }],
    featured: [
        {
            id: 'v1',
            title: 'Calculus Tutoring',
            categoryName: 'Tutoring',
            price: 10,
            averageRating: 4.8,
            thumbnailUrl: null,
            status: 'APPROVED',
        },
    ],
};

describe('useCatalogHome (UT-27)', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('loads catalog data successfully', async () => {
        const spy = vi.spyOn(catalogApi, 'getCatalogHome').mockResolvedValueOnce(SAMPLE_RESPONSE);

        const { result } = renderHook(() => useCatalogHome());

        expect(result.current.loading).toBe(true);
        expect(result.current.error).toBeNull();

        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(result.current.data).toEqual(SAMPLE_RESPONSE);
        expect(result.current.error).toBeNull();
        expect(spy).toHaveBeenCalledTimes(1);
    });

    it('exposes error message and recovers on refetch', async () => {
        const spy = vi
            .spyOn(catalogApi, 'getCatalogHome')
            .mockRejectedValueOnce(new Error('Service unavailable'))
            .mockResolvedValueOnce(SAMPLE_RESPONSE);

        const { result } = renderHook(() => useCatalogHome());

        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.error).toBe('Service unavailable');
        expect(result.current.data).toBeNull();

        act(() => {
            result.current.refetch();
        });

        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.error).toBeNull();
        expect(result.current.data).toEqual(SAMPLE_RESPONSE);
        expect(spy).toHaveBeenCalledTimes(2);
    });

    it('maps Failed to fetch and non-Error rejections to a friendly message', async () => {
        vi.spyOn(catalogApi, 'getCatalogHome')
            .mockRejectedValueOnce(new TypeError('Failed to fetch'))
            .mockRejectedValueOnce('unexpected failure');

        const { result } = renderHook(() => useCatalogHome());

        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.error).toBe('Could not reach the server. Please try again.');

        act(() => {
            result.current.refetch();
        });

        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.error).toBe('Could not reach the server. Please try again.');
    });

    it('ignores AbortError and aborts in-flight requests on unmount', async () => {
        let capturedSignal: AbortSignal | undefined;
        let rejectRequest: ((reason?: unknown) => void) | undefined;

        vi.spyOn(catalogApi, 'getCatalogHome').mockImplementationOnce(
            (signal) =>
                new Promise<CatalogHomeResponse>((_, reject) => {
                    capturedSignal = signal;
                    rejectRequest = reject;
                }),
        );

        const { unmount } = renderHook(() => useCatalogHome());

        expect(capturedSignal?.aborted).toBe(false);
        unmount();
        expect(capturedSignal?.aborted).toBe(true);

        rejectRequest?.(new DOMException('Aborted', 'AbortError'));
        await Promise.resolve();
    });

    it('ignores AbortError when signal is not aborted yet', async () => {
        const abortError = new Error('Aborted');
        abortError.name = 'AbortError';

        vi.spyOn(catalogApi, 'getCatalogHome').mockRejectedValueOnce(abortError);

        const { result } = renderHook(() => useCatalogHome());

        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.error).toBeNull();
    });
});
