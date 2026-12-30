// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import VentureCard from '../components/molecules/VentureCard';
import type { FeaturedVentureItem } from '../model/catalog';
import ExplorerPage from '../pages/ExplorerPage';

const VENTURE: FeaturedVentureItem = {
    id: 'venture-1',
    title: 'Logo Pack',
    categoryName: 'Design',
    price: 30,
    averageRating: null,
    thumbnailUrl: null,
    status: 'APPROVED',
};

const fetchMock = vi.fn();

function respondWith(items: FeaturedVentureItem[], totalElements: number, totalPages: number) {
    fetchMock.mockImplementation(() =>
        Promise.resolve(Response.json({ items, totalElements, totalPages, page: 0, size: 20 })),
    );
}

function CurrentUrl() {
    const location = useLocation();
    return <output data-testid="url">{location.pathname + location.search}</output>;
}

function renderExplorer(url = '/explorer') {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retryDelay: 1 } } });
    render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter initialEntries={[url]}>
                <ExplorerPage />
                <CurrentUrl />
            </MemoryRouter>
        </QueryClientProvider>,
    );
}

beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('scrollTo', vi.fn());
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

describe('Explorer catalog (UT-197)', () => {
    it('shows the approved ventures of the first page', async () => {
        respondWith([VENTURE], 45, 3);
        renderExplorer();

        expect(screen.getByLabelText('Loading ventures')).toBeTruthy();
        expect(await screen.findByRole('heading', { name: 'Logo Pack' })).toBeTruthy();
        expect(screen.getByText('$30.00')).toBeTruthy();
        expect(screen.getByText('No ratings yet')).toBeTruthy();
        expect(screen.getByText('Showing 1–1 of 45')).toBeTruthy();
        expect(fetchMock.mock.calls[0][0]).toContain('/api/v1/catalog/ventures?page=0&size=20');
    });

    it('keeps the selected page in the URL', async () => {
        respondWith([VENTURE], 45, 3);
        renderExplorer();

        fireEvent.click(await screen.findByRole('button', { name: 'Go to page 2' }));

        await waitFor(() => expect(screen.getByTestId('url').textContent).toBe('/explorer?page=2'));
        await waitFor(() => expect(fetchMock.mock.lastCall?.[0]).toContain('page=1&size=20'));
        expect(await screen.findByText('Showing 21–21 of 45')).toBeTruthy();
    });

    it('uses the first page when the URL has an invalid page', async () => {
        respondWith([VENTURE], 1, 1);
        renderExplorer('/explorer?page=abc');

        expect(await screen.findByText('Showing 1–1 of 1')).toBeTruthy();
        expect(screen.queryByRole('navigation')).toBeNull();
    });

    it('shows a message when there are no ventures', async () => {
        respondWith([], 0, 0);
        renderExplorer();

        expect(await screen.findByText('There are no ventures yet')).toBeTruthy();
    });

    it('goes back to the first page from a page that does not exist', async () => {
        respondWith([], 45, 3);
        renderExplorer('/explorer?page=9');

        fireEvent.click(await screen.findByRole('button', { name: 'Go to the first page' }));

        await waitFor(() => expect(screen.getByTestId('url').textContent).toBe('/explorer'));
    });

    it('shows an error and tries again', async () => {
        fetchMock.mockImplementation(() => Promise.resolve(new Response(null, { status: 500 })));
        renderExplorer();

        const tryAgain = await screen.findByRole('button', { name: 'Try again' });
        respondWith([VENTURE], 1, 1);
        fireEvent.click(tryAgain);

        expect(await screen.findByRole('heading', { name: 'Logo Pack' })).toBeTruthy();
    });
});

describe('VentureCard', () => {
    it('shows the rating and replaces a broken image', () => {
        render(<VentureCard venture={{ ...VENTURE, averageRating: 4.8, thumbnailUrl: 'https://example.com/a.jpg' }} />);

        expect(screen.getByText('4.8')).toBeTruthy();
        fireEvent.error(screen.getByAltText('Logo Pack'));
        expect(screen.queryByAltText('Logo Pack')).toBeNull();
    });

    it('calls onClick when the card is selectable', () => {
        const onClick = vi.fn();
        render(<VentureCard venture={VENTURE} onClick={onClick} />);

        fireEvent.click(screen.getByRole('button'));

        expect(onClick).toHaveBeenCalledWith(VENTURE);
    });
});