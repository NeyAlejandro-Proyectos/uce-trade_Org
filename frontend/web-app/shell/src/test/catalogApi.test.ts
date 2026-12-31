import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    getCatalogHome,
    getCatalogVentures,
    getCategories,
    getSearchSuggest,
} from '../api/catalogApi';

describe('catalogApi (UT-27 & UT-29)', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('getCatalogHome returns categories and featured ventures on 200 OK', async () => {
        const payload = {
            categories: [{ id: 'c1', name: 'Design', slug: 'design', iconUrl: null }],
            featured: [
                {
                    id: 'v1',
                    title: 'Logo Design',
                    categoryName: 'Design',
                    price: 15,
                    averageRating: 4.5,
                    thumbnailUrl: null,
                    status: 'APPROVED',
                },
            ],
        };

        const fetchMock = vi.fn().mockResolvedValue(
            new Response(JSON.stringify(payload), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            }),
        );
        vi.stubGlobal('fetch', fetchMock);

        const controller = new AbortController();
        const result = await getCatalogHome(controller.signal);

        expect(result).toEqual(payload);
        expect(fetchMock).toHaveBeenCalledWith(
            expect.stringContaining('/api/v1/catalog/home'),
            expect.objectContaining({
                method: 'GET',
                headers: { Accept: 'application/json' },
                signal: controller.signal,
            }),
        );
    });

    it('getCatalogHome falls back to empty arrays when body is null or fields are invalid', async () => {
        vi.stubGlobal(
            'fetch',
            vi
                .fn()
                .mockResolvedValueOnce(new Response(JSON.stringify(null), { status: 200 }))
                .mockResolvedValueOnce(
                    new Response(JSON.stringify({ categories: 'bad', featured: {} }), { status: 200 }),
                ),
        );

        await expect(getCatalogHome()).resolves.toEqual({ categories: [], featured: [] });
        await expect(getCatalogHome()).resolves.toEqual({ categories: [], featured: [] });
    });

    it('getCatalogHome throws backend detail, message, or fallback message on non-OK responses', async () => {
        vi.stubGlobal(
            'fetch',
            vi
                .fn()
                .mockResolvedValueOnce(
                    new Response(JSON.stringify({ detail: 'Catalog down' }), { status: 503 }),
                )
                .mockResolvedValueOnce(
                    new Response(JSON.stringify({ message: 'Temporarily unavailable' }), { status: 500 }),
                )
                .mockResolvedValueOnce(new Response(JSON.stringify(null), { status: 500 }))
                .mockResolvedValueOnce(new Response('not json', { status: 502 })),
        );

        await expect(getCatalogHome()).rejects.toThrow('Catalog down');
        await expect(getCatalogHome()).rejects.toThrow('Temporarily unavailable');
        await expect(getCatalogHome()).rejects.toThrow(
            'Could not load catalog home data. Please try again.',
        );
        await expect(getCatalogHome()).rejects.toThrow(
            'Could not load catalog home data. Please try again.',
        );
    });

    it('getCatalogVentures sends sanitized query params without Authorization and validates response', async () => {
        const fetchMock = vi
            .fn()
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        page: 1,
                        size: 12,
                        totalElements: 25,
                        totalPages: 3,
                        items: [{ id: 'v1', title: 'Design', categoryName: 'Design', price: 20, averageRating: 4, thumbnailUrl: null, status: 'APPROVED' }],
                    }),
                    { status: 200 },
                ),
            )
            .mockResolvedValueOnce(new Response(JSON.stringify(null), { status: 200 }))
            .mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 500 }));
        vi.stubGlobal('fetch', fetchMock);

        const res = await getCatalogVentures({
            page: 1,
            size: 12,
            categoryId: '  cat-1  ',
            q: '  logo  ',
        });
        expect(res.page).toBe(1);
        expect(res.items).toHaveLength(1);
        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(url).toContain('/api/v1/catalog/ventures?page=1&size=12&categoryId=cat-1&q=logo');
        expect((init.headers as Record<string, string>).Authorization).toBeUndefined();

        const fallback = await getCatalogVentures({ page: -5, size: 0 });
        expect(fallback).toEqual({ page: 0, size: 20, totalElements: 0, totalPages: 0, items: [] });

        await expect(getCatalogVentures({})).rejects.toThrow(
            'Could not load ventures. Please try again.',
        );
    });

    it('getSearchSuggest skips out-of-range queries and handles valid/error responses', async () => {
        const fetchMock = vi
            .fn()
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        query: 'tu',
                        suggestions: [{ id: 's1', title: 'Tutoring', categoryName: 'Tutoring', price: 10 }],
                    }),
                    { status: 200 },
                ),
            )
            .mockResolvedValueOnce(new Response(JSON.stringify(null), { status: 200 }))
            .mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 429 }));
        vi.stubGlobal('fetch', fetchMock);

        await expect(getSearchSuggest('a')).resolves.toEqual({ query: 'a', suggestions: [] });
        await expect(getSearchSuggest('x'.repeat(101))).resolves.toEqual({
            query: 'x'.repeat(101),
            suggestions: [],
        });
        expect(fetchMock).not.toHaveBeenCalled();

        await expect(getSearchSuggest('  tu  ')).resolves.toEqual({
            query: 'tu',
            suggestions: [{ id: 's1', title: 'Tutoring', categoryName: 'Tutoring', price: 10 }],
        });
        await expect(getSearchSuggest('ab')).resolves.toEqual({ query: 'ab', suggestions: [] });
        await expect(getSearchSuggest('ab')).rejects.toThrow('Could not load search suggestions.');
    });

    it('getCategories returns items, falls back on malformed payload, and throws on error', async () => {
        const fetchMock = vi
            .fn()
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        items: [{ id: 'c1', name: 'Design', slug: 'design', iconUrl: null }],
                    }),
                    { status: 200 },
                ),
            )
            .mockResolvedValueOnce(new Response(JSON.stringify({ items: 'bad' }), { status: 200 }))
            .mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 500 }));
        vi.stubGlobal('fetch', fetchMock);

        await expect(getCategories()).resolves.toEqual({
            items: [{ id: 'c1', name: 'Design', slug: 'design', iconUrl: null }],
        });
        await expect(getCategories()).resolves.toEqual({ items: [] });
        await expect(getCategories()).rejects.toThrow('Could not load categories.');
    });
});
