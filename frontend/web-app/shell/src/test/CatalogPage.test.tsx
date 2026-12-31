// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as catalogApi from '../api/catalogApi';
import { resetSuggestCache } from '../hooks/useSearchSuggest';
import type { CatalogVenturesResponse, CategoryItem } from '../model/catalog';
import CatalogPage from '../pages/CatalogPage';

const CATEGORIES: CategoryItem[] = [
    { id: 'c1', name: 'Design', slug: 'design', iconUrl: null },
    { id: 'c2', name: 'Tutoring', slug: 'tutoring', iconUrl: null },
];

function makeResponse(page: number, totalElements = 45, totalPages = 3): CatalogVenturesResponse {
    return {
        page,
        size: 20,
        totalElements,
        totalPages,
        items: [
            {
                id: `v-${page}-1`,
                title: `Venture page ${page + 1}`,
                categoryName: 'Design',
                price: 15,
                averageRating: 4.5,
                thumbnailUrl: null,
                status: 'APPROVED',
            },
        ],
    };
}

function LocationProbe() {
    const location = useLocation();
    return <div data-testid="location">{`${location.pathname}${location.search}`}</div>;
}

function renderCatalog(initialEntry = '/explorer') {
    return render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <LocationProbe />
            <Routes>
                <Route path="/explorer" element={<CatalogPage />} />
                <Route path="/home" element={<div>Home View</div>} />
            </Routes>
        </MemoryRouter>,
    );
}

describe('CatalogPage (UT-29)', () => {
    beforeEach(() => {
        resetSuggestCache();
        vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    });

    afterEach(() => {
        cleanup();
        resetSuggestCache();
        vi.restoreAllMocks();
    });

    it('uses 1-based ?page= in URL and translates to 0-based page when calling API', async () => {
        vi.spyOn(catalogApi, 'getCategories').mockResolvedValue({ items: CATEGORIES });
        const venturesSpy = vi
            .spyOn(catalogApi, 'getCatalogVentures')
            .mockImplementation(async (params) => makeResponse(params.page ?? 0));

        renderCatalog('/explorer?q=logo&categoryId=c1&page=2');

        await waitFor(() => expect(screen.getByText('Venture page 2')).toBeInTheDocument());
        expect(venturesSpy).toHaveBeenCalledWith(
            expect.objectContaining({ page: 1, size: 20, categoryId: 'c1', q: 'logo' }),
            expect.any(AbortSignal),
        );
        expect(screen.getByText('Showing 21–21 of 45')).toBeInTheDocument();

        // Click page 3 -> URL ?page=3, API page=2
        fireEvent.click(screen.getByRole('button', { name: 'Go to page 3' }));
        await waitFor(() => expect(screen.getByText('Venture page 3')).toBeInTheDocument());
        expect(screen.getByTestId('location')).toHaveTextContent('/explorer?q=logo&categoryId=c1&page=3');
        expect(venturesSpy).toHaveBeenLastCalledWith(
            expect.objectContaining({ page: 2, categoryId: 'c1', q: 'logo' }),
            expect.any(AbortSignal),
        );

        // Click page 1 -> omits ?page=, API page=0
        fireEvent.click(screen.getByRole('button', { name: 'Go to page 1' }));
        await waitFor(() => expect(screen.getByText('Venture page 1')).toBeInTheDocument());
        expect(screen.getByTestId('location')).toHaveTextContent('/explorer?q=logo&categoryId=c1');
        expect(venturesSpy).toHaveBeenLastCalledWith(
            expect.objectContaining({ page: 0, categoryId: 'c1', q: 'logo' }),
            expect.any(AbortSignal),
        );
    });

    it('supports combined search, category filter, suggestion selection, clear filters, and back to /home', async () => {
        vi.spyOn(catalogApi, 'getCategories').mockResolvedValue({ items: CATEGORIES });
        vi.spyOn(catalogApi, 'getCatalogVentures').mockImplementation(async (params) =>
            makeResponse(params.page ?? 0),
        );
        vi.spyOn(catalogApi, 'getSearchSuggest').mockResolvedValue({
            query: 'tu',
            suggestions: [
                { id: 's1', title: 'Tutoring Pro', categoryName: 'Tutoring', price: 15 },
            ],
        });

        renderCatalog('/explorer?page=2');
        await waitFor(() => expect(screen.getByText('Venture page 2')).toBeInTheDocument());

        // Apply category filter resets to page 1 (omits page param)
        fireEvent.click(screen.getByRole('button', { name: 'Tutoring' }));
        fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }));
        await waitFor(() =>
            expect(screen.getByTestId('location')).toHaveTextContent('/explorer?categoryId=c2'),
        );

        // Search combines with active category filter and stays on page 1
        const input = screen.getByRole('combobox', { name: 'Search student ventures' });
        fireEvent.change(input, { target: { value: 'math' } });
        fireEvent.submit(screen.getByRole('search'));
        await waitFor(() =>
            expect(screen.getByTestId('location')).toHaveTextContent('/explorer?q=math&categoryId=c2'),
        );

        // Selecting a suggestion updates q while keeping category filter
        fireEvent.change(input, { target: { value: 'tu' } });
        const option = await screen.findByRole('option', { name: /Tutoring Pro/i });
        fireEvent.click(option);
        await waitFor(() =>
            expect(screen.getByTestId('location')).toHaveTextContent(
                '/explorer?q=Tutoring+Pro&categoryId=c2',
            ),
        );

        // Clear filters resets query params
        fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
        await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(/^\/explorer$/));

        // Back to home
        fireEvent.click(screen.getByRole('button', { name: '← Home' }));
        expect(screen.getByText('Home View')).toBeInTheDocument();
    });

    it('renders empty state and error alert with retry, and tolerates category fetch failure', async () => {
        vi.spyOn(catalogApi, 'getCategories').mockRejectedValueOnce(new Error('No categories'));
        const venturesSpy = vi
            .spyOn(catalogApi, 'getCatalogVentures')
            .mockRejectedValueOnce(new Error('Server down'))
            .mockResolvedValueOnce({
                page: 0,
                size: 20,
                totalElements: 0,
                totalPages: 0,
                items: [],
            });

        renderCatalog('/explorer?q=nothing');

        await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Server down'));
        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

        await waitFor(() => expect(screen.getByText('No ventures found')).toBeInTheDocument());
        expect(venturesSpy).toHaveBeenCalledTimes(2);
        expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument();
    });
});
