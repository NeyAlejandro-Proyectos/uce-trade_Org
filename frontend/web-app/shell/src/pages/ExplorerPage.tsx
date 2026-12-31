import { Alert, Box, Button, CircularProgress, Pagination, Paper, Typography } from '@mui/material';
import { CATALOG_PAGE_SIZE } from '../api/catalogVenturesApi';
import VentureGrid from '../components/organisms/VentureGrid';
import { useCatalog } from '../hooks/useCatalog';

// Public Explorer catalog with pagination (UT-197, US-07). Figma: Web / Catalog (Explorer).
export default function ExplorerPage() {
    const { page, ventures, totalElements, totalPages, isLoading, isError, isFetching, retry, goToPage } =
        useCatalog();
    const firstItem = (page - 1) * CATALOG_PAGE_SIZE + 1;
    const lastItem = firstItem + ventures.length - 1;

    return (
        <Box sx={{ maxWidth: 1312, mx: 'auto', px: { xs: 2, md: 4 }, py: { xs: 3, md: 5 } }}>
            <Typography
                component="h1"
                sx={{ mb: 4, fontSize: 28, lineHeight: '36px', fontWeight: 800, color: 'primary.main' }}
            >
                Explore ventures
            </Typography>

            {isLoading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                    <CircularProgress aria-label="Loading ventures" />
                </Box>
            )}

            {isError && (
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" size="small" onClick={retry} disabled={isFetching}>
                            Try again
                        </Button>
                    }
                >
                    We could not load the catalog. Please try again.
                </Alert>
            )}

            {!isLoading && !isError && ventures.length === 0 && (
                <Paper variant="outlined" sx={{ p: 5, textAlign: 'center', borderRadius: '20px' }}>
                    <Typography component="h2" sx={{ fontSize: 18, fontWeight: 700, color: 'primary.main' }}>
                        {totalElements > 0 ? 'There are no ventures on this page' : 'There are no ventures yet'}
                    </Typography>
                    <Typography sx={{ mt: 1, color: '#5B6472' }}>
                        {totalElements > 0
                            ? 'Go back to the first page to see the catalog.'
                            : 'Approved ventures will appear here.'}
                    </Typography>
                    {totalElements > 0 && (
                        <Button variant="contained" onClick={() => goToPage(1)} sx={{ mt: 2, px: 3 }}>
                            Go to the first page
                        </Button>
                    )}
                </Paper>
            )}

            {ventures.length > 0 && <VentureGrid ventures={ventures} />}

            <Box sx={{ mt: 3, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                {ventures.length > 0 && totalPages > 1 && (
                    <Pagination
                        aria-label="Catalog pages"
                        count={totalPages}
                        page={page}
                        onChange={(_event, nextPage) => goToPage(nextPage)}
                        color="primary"
                        shape="rounded"
                        sx={{ '& .MuiPaginationItem-root': { height: 36, minWidth: 36, fontWeight: 700 } }}
                    />
                )}
                {/* Screen readers announce the new range when the page changes */}
                <Typography aria-live="polite" sx={{ fontSize: 14, color: '#5B6472' }}>
                    {ventures.length > 0 && `Showing ${firstItem}–${lastItem} of ${totalElements}`}
                </Typography>
            </Box>
        </Box>
    );
}