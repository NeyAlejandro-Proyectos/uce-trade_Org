import { useState, type FormEvent } from 'react';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import CloseIcon from '@mui/icons-material/Close';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import {
    Alert,
    Box,
    Button as MuiButton,
    CircularProgress,
    Container,
    Dialog,
    DialogContent,
    IconButton,
    InputAdornment,
    Paper,
    Skeleton,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useNavigate } from 'react-router';
import CategoryCard from '../components/molecules/CategoryCard';
import VentureCard from '../components/molecules/VentureCard';
import UserMenu from '../components/organisms/UserMenu';
import { useCatalogHome } from '../hooks/useCatalogHome';
import { useLogout } from '../hooks/useLogout';
import { useSessionStore } from '../hooks/useSessionStore';
import type { CategoryItem } from '../model/catalog';

const MAX_CATEGORIES = 6;
const MAX_FEATURED_VENTURES = 8;
const CATEGORY_SKELETON_KEYS = ['cat-1', 'cat-2', 'cat-3', 'cat-4', 'cat-5', 'cat-6'] as const;
const VENTURE_SKELETON_KEYS = ['venture-1', 'venture-2', 'venture-3', 'venture-4'] as const;

// Public catalog home page with categories and featured ventures (UT-27, US-06).
export default function MarketplaceHomePage() {
    const navigate = useNavigate();
    const user = useSessionStore((state) => state.user);
    const { logout, loggingOut } = useLogout();
    const { data, loading, error, refetch } = useCatalogHome();
    const [searchQuery, setSearchQuery] = useState('');
    const [accountOpen, setAccountOpen] = useState(false);

    const categories = (data?.categories ?? []).slice(0, MAX_CATEGORIES);
    const featured = (data?.featured ?? []).slice(0, MAX_FEATURED_VENTURES);

    const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
    };

    const handleNavigateFromMenu = (path: string) => {
        setAccountOpen(false);
        void navigate(path);
    };

    const handleCategoryClick = (category: CategoryItem) => {
        void navigate(`/home?category=${encodeURIComponent(category.slug)}`);
    };

    const handleLogout = async () => {
        try {
            await logout();
        } finally {
            setAccountOpen(false);
            void navigate('/login', { replace: true });
        }
    };

    return (
        <Box sx={{ bgcolor: 'common.white', minHeight: 'calc(100vh - 56px)' }}>
            {/* Hero section (Figma: Web / Home) */}
            <Box
                component="section"
                aria-labelledby="home-hero-title"
                sx={{
                    bgcolor: '#fdf7ea',
                    borderBottom: '1px solid',
                    borderColor: '#f0e4c8',
                    py: { xs: 5, md: 8 },
                    px: 2,
                }}
            >
                <Container maxWidth="lg">
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: { xs: 2, md: 1 } }}>
                        {user ? (
                            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                                <MuiButton
                                    variant="outlined"
                                    size="small"
                                    startIcon={<AccountCircleOutlinedIcon />}
                                    onClick={() => setAccountOpen(true)}
                                    sx={{
                                        borderRadius: 999,
                                        borderColor: 'primary.main',
                                        color: 'primary.main',
                                        bgcolor: 'common.white',
                                        px: 2,
                                        py: 0.75,
                                        fontWeight: 700,
                                        '&:hover': {
                                            borderColor: 'primary.main',
                                            bgcolor: '#f5ecd7',
                                        },
                                    }}
                                >
                                    {user.fullName || user.email}
                                </MuiButton>
                                <MuiButton
                                    variant="outlined"
                                    size="small"
                                    disabled={loggingOut}
                                    onClick={() => {
                                        void handleLogout();
                                    }}
                                    sx={{
                                        borderRadius: 999,
                                        borderColor: 'primary.main',
                                        color: 'primary.main',
                                        bgcolor: 'common.white',
                                        px: 2,
                                        py: 0.75,
                                        fontWeight: 700,
                                        '&:hover': {
                                            borderColor: 'primary.main',
                                            bgcolor: '#f5ecd7',
                                        },
                                    }}
                                >
                                    Log out
                                </MuiButton>
                            </Stack>
                        ) : (
                            <MuiButton
                                variant="contained"
                                color="primary"
                                size="small"
                                onClick={() => {
                                    void navigate('/login');
                                }}
                                sx={{
                                    borderRadius: 999,
                                    px: 2.5,
                                    py: 0.75,
                                    fontWeight: 700,
                                }}
                            >
                                Log in
                            </MuiButton>
                        )}
                    </Box>

                    <Stack
                        spacing={2}
                        sx={{
                            alignItems: 'center',
                            textAlign: 'center',
                            maxWidth: 720,
                            mx: 'auto',
                        }}
                    >
                        <Typography
                            id="home-hero-title"
                            variant="h3"
                            component="h1"
                            sx={{
                                fontWeight: 800,
                                color: 'primary.main',
                                fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                                lineHeight: 1.15,
                            }}
                        >
                            Hey! Find what UCE students create
                        </Typography>

                        <Typography
                            variant="h6"
                            component="p"
                            sx={{
                                color: 'text.secondary',
                                fontWeight: 500,
                                fontSize: { xs: '1rem', md: '1.15rem' },
                                maxWidth: 560,
                            }}
                        >
                            Tutoring, food, design and more — made by classmates like you.
                        </Typography>

                        {/* Visual search bar (predictive search logic will be added in UT-29) */}
                        <Box
                            component="form"
                            role="search"
                            onSubmit={handleSearchSubmit}
                            sx={{ width: '100%', maxWidth: 600, pt: 1.5 }}
                        >
                            <Paper
                                elevation={0}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    borderRadius: 999,
                                    border: '1px solid',
                                    borderColor: '#e6d8b5',
                                    bgcolor: 'common.white',
                                    px: 1,
                                    py: 0.5,
                                    boxShadow: '0 6px 20px rgba(13, 33, 73, 0.06)',
                                }}
                            >
                                <TextField
                                    fullWidth
                                    variant="standard"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search tutoring, design, food, software..."
                                    slotProps={{
                                        input: {
                                            disableUnderline: true,
                                            startAdornment: (
                                                <InputAdornment position="start" sx={{ pl: 1.5 }}>
                                                    <SearchRoundedIcon sx={{ color: 'primary.main' }} />
                                                </InputAdornment>
                                            ),
                                            inputProps: {
                                                'aria-label': 'Search student ventures',
                                            },
                                        },
                                    }}
                                    sx={{ px: 1, py: 0.5 }}
                                />
                                <MuiButton
                                    type="submit"
                                    variant="contained"
                                    color="primary"
                                    sx={{
                                        borderRadius: 999,
                                        px: 3,
                                        py: 1,
                                        whiteSpace: 'nowrap',
                                        flexShrink: 0,
                                    }}
                                >
                                    Search
                                </MuiButton>
                            </Paper>
                        </Box>
                    </Stack>
                </Container>
            </Box>

            <Container maxWidth="lg" sx={{ py: { xs: 5, md: 7 } }}>
                {loading && (
                    <Stack spacing={6}>
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1.5 }}>
                            <CircularProgress size={24} aria-label="Loading catalog" />
                            <Typography color="text.secondary" sx={{ fontWeight: 600 }}>
                                Loading marketplace...
                            </Typography>
                        </Box>

                        <Box>
                            <Skeleton variant="text" width={180} height={38} sx={{ mb: 2 }} />
                            <Box
                                sx={{
                                    display: 'grid',
                                    gap: 2,
                                    gridTemplateColumns: {
                                        xs: 'repeat(2, minmax(0, 1fr))',
                                        sm: 'repeat(3, minmax(0, 1fr))',
                                        md: 'repeat(6, minmax(0, 1fr))',
                                    },
                                }}
                            >
                                {CATEGORY_SKELETON_KEYS.map((key) => (
                                    <Skeleton
                                        key={key}
                                        variant="rounded"
                                        height={132}
                                        sx={{ borderRadius: 1 }}
                                    />
                                ))}
                            </Box>
                        </Box>

                        <Box>
                            <Skeleton variant="text" width={220} height={38} sx={{ mb: 2 }} />
                            <Box
                                sx={{
                                    display: 'grid',
                                    gap: 2.5,
                                    gridTemplateColumns: {
                                        xs: '1fr',
                                        sm: 'repeat(2, minmax(0, 1fr))',
                                        md: 'repeat(4, minmax(0, 1fr))',
                                    },
                                }}
                            >
                                {VENTURE_SKELETON_KEYS.map((key) => (
                                    <Skeleton
                                        key={key}
                                        variant="rounded"
                                        height={290}
                                        sx={{ borderRadius: 1 }}
                                    />
                                ))}
                            </Box>
                        </Box>
                    </Stack>
                )}

                {!loading && error && (
                    <Paper variant="outlined" sx={{ p: 4, borderRadius: 1 }}>
                        <Alert
                            severity="error"
                            action={
                                <MuiButton color="inherit" size="small" onClick={refetch} sx={{ fontWeight: 700 }}>
                                    Retry
                                </MuiButton>
                            }
                        >
                            {error}
                        </Alert>
                    </Paper>
                )}

                {!loading && !error && (
                    <Stack spacing={7}>
                        {/* Categories section */}
                        <Box component="section" aria-labelledby="categories-heading">
                            <Typography
                                id="categories-heading"
                                variant="h5"
                                component="h2"
                                sx={{ fontWeight: 800, color: 'primary.main', mb: 3 }}
                            >
                                Categories
                            </Typography>

                            {categories.length === 0 ? (
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 4,
                                        textAlign: 'center',
                                        bgcolor: '#fdf7ea',
                                        borderColor: '#f0e4c8',
                                        borderRadius: 1,
                                    }}
                                >
                                    <Typography color="text.secondary">
                                        No categories available right now.
                                    </Typography>
                                </Paper>
                            ) : (
                                <Box
                                    sx={{
                                        display: 'grid',
                                        gap: 2,
                                        gridTemplateColumns: {
                                            xs: 'repeat(2, minmax(0, 1fr))',
                                            sm: 'repeat(3, minmax(0, 1fr))',
                                            md: 'repeat(6, minmax(0, 1fr))',
                                        },
                                    }}
                                >
                                    {categories.map((category) => (
                                        <CategoryCard
                                            key={category.id}
                                            category={category}
                                            onClick={handleCategoryClick}
                                        />
                                    ))}
                                </Box>
                            )}
                        </Box>

                        {/* Featured ventures section */}
                        <Box component="section" aria-labelledby="featured-heading">
                            <Typography
                                id="featured-heading"
                                variant="h5"
                                component="h2"
                                sx={{ fontWeight: 800, color: 'primary.main', mb: 3 }}
                            >
                                Featured ventures
                            </Typography>

                            {featured.length === 0 ? (
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 4,
                                        textAlign: 'center',
                                        bgcolor: '#fdf7ea',
                                        borderColor: '#f0e4c8',
                                        borderRadius: 1,
                                    }}
                                >
                                    <Typography color="text.secondary">
                                        No featured ventures available yet.
                                    </Typography>
                                </Paper>
                            ) : (
                                <Box
                                    sx={{
                                        display: 'grid',
                                        gap: 2.5,
                                        gridTemplateColumns: {
                                            xs: '1fr',
                                            sm: 'repeat(2, minmax(0, 1fr))',
                                            md: 'repeat(4, minmax(0, 1fr))',
                                        },
                                    }}
                                >
                                    {featured.map((venture) => (
                                        <VentureCard key={venture.id} venture={venture} />
                                    ))}
                                </Box>
                            )}
                        </Box>
                    </Stack>
                )}
            </Container>

            {user && (
                <Dialog
                    open={accountOpen}
                    onClose={() => setAccountOpen(false)}
                    maxWidth="xs"
                    fullWidth
                    aria-label="Account menu"
                    slotProps={{
                        paper: {
                            sx: { borderRadius: 2, overflow: 'visible', bgcolor: 'transparent', boxShadow: 'none' },
                        },
                    }}
                >
                    <DialogContent sx={{ p: 0, position: 'relative' }}>
                        <IconButton
                            aria-label="Close account menu"
                            onClick={() => setAccountOpen(false)}
                            sx={{ position: 'absolute', top: 12, right: 12, zIndex: 1 }}
                        >
                            <CloseIcon />
                        </IconButton>
                        <UserMenu
                            user={user}
                            onLogout={() => {
                                void handleLogout();
                            }}
                            onOpenProfile={() => handleNavigateFromMenu('/profile')}
                            onOpenVentures={
                                user.role === 'UCE_STUDENT'
                                    ? () => handleNavigateFromMenu('/student/ventures')
                                    : undefined
                            }
                            onOpenModeration={
                                user.role === 'UCE_ADMIN'
                                    ? () => handleNavigateFromMenu('/admin/moderation')
                                    : undefined
                            }
                            onOpenCommission={
                                user.role === 'UCE_ADMIN'
                                    ? () => handleNavigateFromMenu('/admin/settings')
                                    : undefined
                            }
                            loggingOut={loggingOut}
                        />
                    </DialogContent>
                </Dialog>
            )}
        </Box>
    );
}
