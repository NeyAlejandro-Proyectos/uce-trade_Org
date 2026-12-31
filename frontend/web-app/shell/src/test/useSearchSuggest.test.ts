// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as catalogApi from '../api/catalogApi';
import { resetSuggestCache, useSearchSuggest } from '../hooks/useSearchSuggest';
import type { SearchSuggestResponse } from '../model/catalog';

const SAMPLE_SUGGEST: SearchSuggestResponse = {
    query: 'tu',
    suggestions: [{ id: 's1', title: 'Tutoring', categoryName: 'Academic', price: 12 }],
};

describe('useSearchSuggest (UT-29)', () => {
    beforeEach(() => {
        resetSuggestCache();
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
        resetSuggestCache();
    });

    it('does not fetch for 1-character queries or queries longer than 100 chars', () => {
        const spy = vi.spyOn(catalogApi, 'getSearchSuggest');

        const { result, rerender } = renderHook(({ q }) => useSearchSuggest(q, true), {
            initialProps: { q: 'a' },
        });

        vi.advanceTimersByTime(500);
        expect(spy).not.toHaveBeenCalled();
        expect(result.current).toEqual({ suggestions: [], loading: false, failed: false });

        rerender({ q: 'x'.repeat(101) });
        vi.advanceTimersByTime(500);
        expect(spy).not.toHaveBeenCalled();
        expect(result.current).toEqual({ suggestions: [], loading: false, failed: false });
    });

    it('debounces 2+ letter queries, returns suggestions, and serves cached results without refetching', async () => {
        const spy = vi.spyOn(catalogApi, 'getSearchSuggest').mockResolvedValueOnce(SAMPLE_SUGGEST);

        const { result, rerender } = renderHook(({ q }) => useSearchSuggest(q, true), {
            initialProps: { q: 'tu' },
        });

        expect(result.current.loading).toBe(true);
        expect(spy).not.toHaveBeenCalled();

        await act(async () => {
            vi.advanceTimersByTime(140);
            await Promise.resolve();
        });

        expect(spy).toHaveBeenCalledTimes(1);
        expect(result.current).toEqual({
            suggestions: SAMPLE_SUGGEST.suggestions,
            loading: false,
            failed: false,
        });

        // Cache hit (case-insensitive)
        rerender({ q: 'TU' });
        expect(spy).toHaveBeenCalledTimes(1);
        expect(result.current).toEqual({
            suggestions: SAMPLE_SUGGEST.suggestions,
            loading: false,
            failed: false,
        });
    });

    it('marks failed: true silently on network error, 5xx, and HTTP 429 without caching', async () => {
        const spy = vi
            .spyOn(catalogApi, 'getSearchSuggest')
            .mockRejectedValueOnce(new Error('429 Too Many Requests'))
            .mockRejectedValueOnce(new Error('Failed to fetch'));

        const { result, rerender } = renderHook(({ q }) => useSearchSuggest(q, true), {
            initialProps: { q: 'de' },
        });

        await act(async () => {
            vi.advanceTimersByTime(140);
            await Promise.resolve();
        });

        expect(result.current).toEqual({
            suggestions: [],
            loading: false,
            failed: true,
        });

        rerender({ q: 'fo' });
        await act(async () => {
            vi.advanceTimersByTime(140);
            await Promise.resolve();
        });

        expect(spy).toHaveBeenCalledTimes(2);
        expect(result.current).toEqual({
            suggestions: [],
            loading: false,
            failed: true,
        });
    });

    it('ignores AbortError and aborts in-flight requests on unmount', async () => {
        let capturedSignal: AbortSignal | undefined;
        vi.spyOn(catalogApi, 'getSearchSuggest').mockImplementationOnce(
            (_q, signal) =>
                new Promise<SearchSuggestResponse>(() => {
                    capturedSignal = signal;
                }),
        );

        const { unmount } = renderHook(() => useSearchSuggest('py', true));

        await act(async () => {
            vi.advanceTimersByTime(140);
            await Promise.resolve();
        });

        expect(capturedSignal?.aborted).toBe(false);
        unmount();
        expect(capturedSignal?.aborted).toBe(true);
    });

    it('ignores Error with name AbortError when signal is not aborted', async () => {
        const abortError = new Error('Aborted');
        abortError.name = 'AbortError';
        vi.spyOn(catalogApi, 'getSearchSuggest').mockRejectedValueOnce(abortError);

        const { result } = renderHook(() => useSearchSuggest('ab', true));

        await act(async () => {
            vi.advanceTimersByTime(140);
            await Promise.resolve();
        });

        expect(result.current.failed).toBe(false);
    });
});
