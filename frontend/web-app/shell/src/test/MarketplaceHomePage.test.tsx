// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as authApi from '../api/authApi';
import * as catalogApi from '../api/catalogApi';
import { resetSuggestCache } from '../hooks/useSearchSuggest';
import { useSessionStore } from '../hooks/useSessionStore';
import type { CatalogHomeResponse, CategoryItem, FeaturedVentureItem } from '../model/catalog';
import type { SessionUser } from '../model/session';
import MarketplaceHomePage from '../pages/MarketplaceHomePage';

function makeCategories(count: number): CategoryItem[] {
    const slugs = ['design', 'software-tech', 'academic-tutoring', 'photography-video', 'marketing-writing', 'food', 'crafts'];
    return Array.from({ length: count }, (_, idx) => ({
        id: `cat-${idx + 1}`,
        name: `Category ${idx + 1}`,
        slug: slugs[idx % slugs.length],
        iconUrl: null,
    }));
}

function makeVentures(count: number): FeaturedVentureItem[] {
    return Array.from({ length: count }, (_, idx) => ({
        id: `ven-${idx + 1}`,
        title: `Venture ${idx + 1}`,
        categoryName: 'Design',
        price: 10 + idx,
        averageRating: idx % 2 === 0 ? 4.5 : null,
        thumbnailUrl: null,
        status: 'APPROVED',
    }));
}

function LocationProbe() {
    const location = useLocation();
    return <div data-testid="location">{`${location.pathname}${location.search}`}</div>;
}

function renderMarketplaceHome(initialEntry = '/home') {
    return render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <LocationProbe />
            <Routes>
                <Route path="/home" element={<MarketplaceHomePage />} />
                <Route path="/explorer" element={<div>Explorer View</div>} />
                <Route path="/login" element={<div>Login View</div>} />
                <Route path="/profile" element={<div>Profile View</div>} />
                <Route path="/student/ventures" element={<div>Student Ventures View</div>} />
                <Route path="/admin/moderation" element={<div>Moderation View</div>} />
                <Route path="/admin/settings" element={<div>Commission Settings View</div>} />
            </Routes>
        </MemoryRouter>,
    );
}

const CLIENT_USER: SessionUser = {
    id: 'u-client',
    fullName: 'Ana Torres',
    email: 'ana@uce.edu.ec',
    role: 'UCE_CLIENT',
};

const STUDENT_USER: SessionUser = {
    id: 'u-student',
    fullName: 'Mateo Ruiz',
    email: 'mateo@uce.edu.ec',
    role: 'UCE_STUDENT',
};

const ADMIN_USER: SessionUser = {
    id: 'u-admin',
    fullName: 'Lucia Vega',
    email: 'lucia@uce.edu.ec',
    role: 'UCE_ADMIN',
};

describe('MarketplaceHomePage (UT-27 & UT-29)', () => {
    beforeEach(() => {
        resetSuggestCache();
        useSessionStore.getState().logout();
    });

    afterEach(() => {
        cleanup();
        resetSuggestCache();
        useSessionStore.getState().logout();
        vi.restoreAllMocks();
    });

    it('renders loading state, then up to 6 categories and up to 8 featured ventures with Log in button when logged out', async () => {
        let resolveRequest!: (value: CatalogHomeResponse) => void;
        vi.spyOn(catalogApi, 'getCatalogHome').mockReturnValueOnce(
            new Promise<CatalogHomeResponse>((resolve) => {
                resolveRequest = resolve;
            }),
        );

        renderMarketplaceHome();

        expect(screen.getByText('Loading marketplace...')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument();

        resolveRequest({
            categories: makeCategories(7),
            featured: makeVentures(10),
        });

        await waitFor(() => expect(screen.getByText('Category 1')).toBeInTheDocument());

        expect(screen.getByText('Category 6')).toBeInTheDocument();
        expect(screen.queryByText('Category 7')).not.toBeInTheDocument();
        expect(screen.getByText('Venture 8')).toBeInTheDocument();
        expect(screen.queryByText('Venture 9')).not.toBeInTheDocument();

        // Category click navigates to /explorer?categoryId=...
        fireEvent.click(screen.getByRole('button', { name: 'Category 1' }));
        expect(screen.getByTestId('location')).toHaveTextContent('/explorer?categoryId=cat-1');
    });

    it('navigates to /explorer when submitting search, empty search, or selecting a suggestion', async () => {
        vi.spyOn(catalogApi, 'getCatalogHome').mockResolvedValue({
            categories: makeCategories(1),
            featured: makeVentures(1),
        });
        vi.spyOn(catalogApi, 'getSearchSuggest').mockResolvedValue({
            query: 'tu',
            suggestions: [
                { id: 's1', title: 'Tutoring Pro', categoryName: 'Tutoring', price: 15 },
            ],
        });

        renderMarketplaceHome();
        await waitFor(() => expect(screen.getByText('Category 1')).toBeInTheDocument());

        // Search submit with query -> /explorer?q=...
        const searchInput = screen.getByLabelText('Search student ventures');
        fireEvent.change(searchInput, { target: { value: 'tutoring' } });
        fireEvent.submit(screen.getByRole('search'));
        expect(screen.getByTestId('location')).toHaveTextContent('/explorer?q=tutoring');
        cleanup();

        // Empty search -> /explorer
        renderMarketplaceHome();
        await waitFor(() => expect(screen.getByText('Category 1')).toBeInTheDocument());
        fireEvent.submit(screen.getByRole('search'));
        expect(screen.getByTestId('location')).toHaveTextContent('/explorer');
        cleanup();

        // Suggestion select -> /explorer?q=...
        renderMarketplaceHome();
        await waitFor(() => expect(screen.getByText('Category 1')).toBeInTheDocument());
        fireEvent.change(screen.getByLabelText('Search student ventures'), {
            target: { value: 'tu' },
        });
        const option = await screen.findByRole('option', { name: /Tutoring Pro/i });
        fireEvent.click(option);
        expect(screen.getByTestId('location')).toHaveTextContent('/explorer?q=Tutoring%20Pro');
    });

    it('navigates to /login when clicking Log in while logged out', async () => {
        vi.spyOn(catalogApi, 'getCatalogHome').mockResolvedValueOnce({
            categories: [],
            featured: [],
        });

        renderMarketplaceHome();
        await waitFor(() =>
            expect(screen.getByText('No categories available right now.')).toBeInTheDocument(),
        );
        expect(screen.getByText('No featured ventures available yet.')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
        expect(screen.getByText('Login View')).toBeInTheDocument();
    });

    it('renders error alert and retries fetching when clicking Retry', async () => {
        const spy = vi
            .spyOn(catalogApi, 'getCatalogHome')
            .mockRejectedValueOnce(new Error('Catalog service down'))
            .mockResolvedValueOnce({
                categories: makeCategories(1),
                featured: makeVentures(1),
            });

        renderMarketplaceHome();

        await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Catalog service down'));

        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

        await waitFor(() => expect(screen.getByText('Venture 1')).toBeInTheDocument());
        expect(spy).toHaveBeenCalledTimes(2);
    });

    it('shows account controls and visible Log out for an authenticated client, navigating to /login on logout', async () => {
        useSessionStore.getState().login(CLIENT_USER, 'token-client');
        vi.spyOn(catalogApi, 'getCatalogHome').mockResolvedValue({
            categories: [],
            featured: [],
        });
        const logoutSpy = vi.spyOn(authApi, 'logout').mockResolvedValue();

        renderMarketplaceHome();

        await waitFor(() =>
            expect(screen.getByText('No categories available right now.')).toBeInTheDocument(),
        );

        expect(screen.queryByRole('button', { name: 'Log in' })).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Ana Torres' })).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Ana Torres' }));
        const dialog = await screen.findByRole('dialog');
        expect(within(dialog).getByText('Hello, Ana Torres')).toBeInTheDocument();
        fireEvent.click(within(dialog).getByRole('button', { name: 'Close account menu' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

        fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
        await waitFor(() => expect(screen.getByText('Login View')).toBeInTheDocument());
        expect(logoutSpy).toHaveBeenCalledTimes(1);
        expect(useSessionStore.getState().user).toBeNull();
    });

    it('navigates from account menu to profile, student ventures, and admin pages', async () => {
        vi.spyOn(catalogApi, 'getCatalogHome').mockResolvedValue({
            categories: [],
            featured: [],
        });

        useSessionStore.getState().login(STUDENT_USER, 'token-student');
        renderMarketplaceHome();
        await waitFor(() => expect(screen.getByRole('button', { name: 'Mateo Ruiz' })).toBeInTheDocument());
        fireEvent.click(screen.getByRole('button', { name: 'Mateo Ruiz' }));
        fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'My ventures' }));
        expect(screen.getByText('Student Ventures View')).toBeInTheDocument();
        cleanup();

        useSessionStore.getState().login(ADMIN_USER, 'token-admin');
        vi.spyOn(authApi, 'logout').mockResolvedValue();
        renderMarketplaceHome();
        await waitFor(() => expect(screen.getByRole('button', { name: 'Lucia Vega' })).toBeInTheDocument());
        fireEvent.click(screen.getByRole('button', { name: 'Lucia Vega' }));
        fireEvent.click(
            within(await screen.findByRole('dialog')).getByRole('button', { name: 'Pending ventures review' }),
        );
        expect(screen.getByText('Moderation View')).toBeInTheDocument();
        cleanup();

        useSessionStore.getState().login(ADMIN_USER, 'token-admin');
        renderMarketplaceHome();
        await waitFor(() => expect(screen.getByRole('button', { name: 'Lucia Vega' })).toBeInTheDocument());
        fireEvent.click(screen.getByRole('button', { name: 'Lucia Vega' }));
        fireEvent.click(
            within(await screen.findByRole('dialog')).getByRole('button', { name: 'Commission settings' }),
        );
        expect(screen.getByText('Commission Settings View')).toBeInTheDocument();
        cleanup();

        useSessionStore.getState().login(CLIENT_USER, 'token-client');
        renderMarketplaceHome();
        await waitFor(() => expect(screen.getByRole('button', { name: 'Ana Torres' })).toBeInTheDocument());
        fireEvent.click(screen.getByRole('button', { name: 'Ana Torres' }));
        fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'My profile' }));
        expect(screen.getByText('Profile View')).toBeInTheDocument();
        cleanup();

        useSessionStore.getState().login(CLIENT_USER, 'token-client');
        renderMarketplaceHome();
        await waitFor(() => expect(screen.getByRole('button', { name: 'Ana Torres' })).toBeInTheDocument());
        fireEvent.click(screen.getByRole('button', { name: 'Ana Torres' }));
        fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Log out' }));
        await waitFor(() => expect(screen.getByText('Login View')).toBeInTheDocument());
    });
});
