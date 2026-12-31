import { useEffect, useState } from 'react';
import {
    Alert,
    Box,
    Button as MuiButton,
    CircularProgress,
    Container,
    Pagination,
    Paper,
    Skeleton,
    Stack,
    Typography,
} from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router';
import { getCategories } from '../api/catalogApi';
import SearchBar from '../components/molecules/SearchBar';
import VentureCard from '../components/molecules/VentureCard';
import CatalogFilters from '../components/organisms/CatalogFilters';
import { useCatalogVentures } from '../hooks/useCatalogVentures';
import type { CategoryItem, SearchSuggestionItem } from '../model/catalog';

const DEFAULT_PAGE_SIZE = 20;
const CATALOG_SKELETON_KEYS = [
    'catalog-sk-1',
    'catalog-sk-2',
    'catalog-sk-3',
    'catalog-sk-4',
    'catalog-sk-5',
    'catalog-sk-6',
] as const;

// Explore ventures catalog page with predictive search, filters, and pagination (UT-29, US-08).
export default function CatalogPage() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const urlQ = searchParams.get('q') ?? '';
    const categoryId = searchParams.get('categoryId') ?? '';
    const rawPage = Number.parseInt(searchParams.get('page') ?? '1', 10);
    // URL pagination is 1-based (?page=1 or omitted for first page); API expects 0-based page index.
    const displayPage = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
    const apiPage = displayPage - 1;

    const [searchInput, setSearchInput] = useState(urlQ);
    const [prevUrlQ, setPrevUrlQ] = useState(urlQ);
    if (urlQ !== prevUrlQ) {
        setPrevUrlQ(urlQ);
        setSearchInput(urlQ);
    }

    const [categories, setCategories] = useState<CategoryItem[]>([]);
    const [categoriesLoading, setCategoriesLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();

        const loadCategories = async () => {
            try {
                const response = await getCategories(controller.signal);
                if (controller.signal.aborted) return;
                setCategories(response.items);
            } catch (err: unknown) {
                if (controller.signal.aborted) return;
                if (err instanceof Error && err.name === 'AbortError') return;
                if (err instanceof DOMException && err.name === 'AbortError') return;
            } finally {
                if (!controller.signal.aborted) {
                    setCategoriesLoading(false);
                }
            }
        };

        void loadCategories();

        return () => controller.abort();
    }, []);

    const { data, loading, error, refetch } = useCatalogVentures({
        page: apiPage,
        size: DEFAULT_PAGE_SIZE,
        categoryId,
        q: urlQ,
    });

    const updateQueryParams = (next: { q?: string; categoryId?: string; page?: number }) => {
        const params = new URLSearchParams();
        const nextQ = (next.q ?? '').trim();
        const nextCategoryId = (next.categoryId ?? '').trim();
        const nextPage = next.page ?? 1;

        if (nextQ) params.set('q', nextQ);
        if (nextCategoryId) params.set('categoryId', nextCategoryId);
        if (nextPage > 1) params.set('page', String(nextPage));

        setSearchParams(params);
    };

    const handleSearch = (query: string) => {
        updateQueryParams({ q: query, categoryId, page: 1 });
    };

    const handleSelectSuggestion = (suggestion: SearchSuggestionItem) => {
        setSearchInput(suggestion.title);
        updateQueryParams({ q: suggestion.title, categoryId, page: 1 });
    };

    const handleApplyFilters = (nextCategoryId: string) => {
        updateQueryParams({ q: urlQ, categoryId: nextCategoryId, page: 1 });
    };

    const handleClearFilters = () => {
        setSearchInput('');
        setSearchParams(new URLSearchParams());
    };

    const handlePageChange = (_: unknown, nextOneIndexedPage: number) => {
        updateQueryParams({ q: urlQ, categoryId, page: nextOneIndexedPage });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const items = data?.items ?? [];
    const totalElements = data?.totalElements ?? 0;
    const totalPages = data?.totalPages ?? 0;
    const currentApiPage = data?.page ?? apiPage;
    const pageSize = data?.size ?? DEFAULT_PAGE_SIZE;
    const startItem = totalElements === 0 ? 0 : currentApiPage * pageSize + 1;
    const endItem = Math.min(totalElements, currentApiPage * pageSize + items.length);

    return (
        <Box sx={{ bgcolor: 'common.white', minHeight: 'calc(100vh - 56px)' }}>
            {/* Top catalog header with Explore ventures title and SearchBar */}
            <Box
                component="section"
                aria-labelledby="explore-heading"
                sx={{
                    bgcolor: '#fdf7ea',
                    borderBottom: '1px solid',
                    borderColor: '#f0e4c8',
                    py: { xs: 3.5, md: 4.5 },
                    px: 2,
                }}
            >
                <Container maxWidth="lg">
                    <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        spacing={2.5}
                        sx={{
                            alignItems: { xs: 'stretch', md: 'center' },
                            justifyContent: 'space-between',
                        }}
                    >
                        <Box>
                            <MuiButton
                                variant="text"
                                size="small"
                                onClick={() => {
                                    void navigate('/home');
                                }}
                                sx={{ px: 0, py: 0.5, mb: 0.5, color: 'text.secondary' }}
                            >
                                ← Home
                            </MuiButton>
                            <Typography
                                id="explore-heading"
                                variant="h4"
                                component="h1"
                                sx={{ fontWeight: 800, color: 'primary.main' }}
                            >
                                Explore ventures
                            </Typography>
                        </Box>

                        <SearchBar
                            value={searchInput}
                            onChange={setSearchInput}
                            onSearch={handleSearch}
                            onSelectSuggestion={handleSelectSuggestion}
                            maxWidth={540}
                        />
                    </Stack>
                </Container>
            </Box>

            <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
                <Box
                    sx={{
                        display: 'grid',
                        gap: 3.5,
                        alignItems: 'start',
                        gridTemplateColumns: {
                            xs: '1fr',
                            md: '280px minmax(0, 1fr)',
                        },
                    }}
                >
                    <CatalogFilters
                        key={categoryId}
                        categories={categories}
                        categoriesLoading={categoriesLoading}
                        selectedCategoryId={categoryId}
                        onApplyFilters={handleApplyFilters}
                        onClearFilters={handleClearFilters}
                    />

                    <Box component="section" aria-label="Catalog results">
                        {loading && (
                            <Stack spacing={3}>
                                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                                    <CircularProgress size={20} aria-label="Loading ventures" />
                                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                                        Loading ventures...
                                    </Typography>
                                </Stack>
                                <Box
                                    sx={{
                                        display: 'grid',
                                        gap: 2.5,
                                        gridTemplateColumns: {
                                            xs: '1fr',
                                            sm: 'repeat(2, minmax(0, 1fr))',
                                            lg: 'repeat(3, minmax(0, 1fr))',
                                        },
                                    }}
                                >
                                    {CATALOG_SKELETON_KEYS.map((key) => (
                                        <Skeleton
                                            key={key}
                                            variant="rounded"
                                            height={290}
                                            sx={{ borderRadius: 1 }}
                                        />
                                    ))}
                                </Box>
                            </Stack>
                        )}

                        {!loading && error && (
                            <Paper variant="outlined" sx={{ p: 4, borderRadius: 1 }}>
                                <Alert
                                    severity="error"
                                    action={
                                        <MuiButton
                                            color="inherit"
                                            size="small"
                                            onClick={refetch}
                                            sx={{ fontWeight: 700 }}
                                        >
                                            Retry
                                        </MuiButton>
                                    }
                                >
                                    {error}
                                </Alert>
                            </Paper>
                        )}

                        {!loading && !error && items.length === 0 && (
                            <Paper
                                variant="outlined"
                                sx={{
                                    p: { xs: 4, md: 6 },
                                    textAlign: 'center',
                                    bgcolor: '#fdf7ea',
                                    borderColor: '#f0e4c8',
                                    borderRadius: 1,
                                }}
                            >
                                <Typography
                                    variant="h6"
                                    component="h2"
                                    sx={{ fontWeight: 800, color: 'primary.main' }}
                                >
                                    No ventures found
                                </Typography>
                                <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
                                    Try adjusting your search keywords or clearing your active filters.
                                </Typography>
                                {(urlQ || categoryId) && (
                                    <MuiButton variant="contained" color="primary" onClick={handleClearFilters}>
                                        Clear filters
                                    </MuiButton>
                                )}
                            </Paper>
                        )}

                        {!loading && !error && items.length > 0 && (
                            <Stack spacing={4}>
                                <Box
                                    sx={{
                                        display: 'grid',
                                        gap: 2.5,
                                        gridTemplateColumns: {
                                            xs: '1fr',
                                            sm: 'repeat(2, minmax(0, 1fr))',
                                            lg: 'repeat(3, minmax(0, 1fr))',
                                        },
                                    }}
                                >
                                    {items.map((venture) => (
                                        <VentureCard key={venture.id} venture={venture} />
                                    ))}
                                </Box>

                                <Stack
                                    direction={{ xs: 'column', sm: 'row' }}
                                    spacing={2}
                                    sx={{
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        pt: 1,
                                    }}
                                >
                                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                                        Showing {startItem}–{endItem} of {totalElements}
                                    </Typography>

                                    {totalPages > 1 && (
                                        <Pagination
                                            count={totalPages}
                                            page={currentApiPage + 1}
                                            onChange={handlePageChange}
                                            color="primary"
                                            shape="rounded"
                                        />
                                    )}
                                </Stack>
                            </Stack>
                        )}
                    </Box>
                </Box>
            </Container>
        </Box>
    );
}
