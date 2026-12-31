import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCatalogHome } from '../api/catalogApi';

describe('catalogApi (UT-27)', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('returns categories and featured ventures on 200 OK', async () => {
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

    it('falls back to empty arrays when body is null or fields are not arrays', async () => {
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

    it('throws backend detail, message, or fallback message on non-OK responses', async () => {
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
});
