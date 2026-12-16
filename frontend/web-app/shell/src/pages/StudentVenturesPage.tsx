import { Alert, Box, Button as MuiButton, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import Button from '../components/atoms/Button';
import DeleteVentureDialog from '../components/organisms/DeleteVentureDialog';
import StudentVenturesList from '../components/organisms/StudentVenturesList';
import VentureForm from '../components/organisms/VentureForm';
import { useStudentVentures } from '../hooks/useStudentVentures';

type Props = {
    onBack?: () => void;
};

// Student ventures dashboard page (UT-99, US-05, FR-37):
// Handles loading, empty, API-down (cached data or clear message), create/edit form, and delete dialog.
export default function StudentVenturesPage({ onBack }: Props) {
    const {
        ventures,
        isLoading,
        isFetching,
        isApiDownWithoutCache,
        isShowingCachedOnError,
        retryLoad,
        categories,
        commissionPreview,
        isUsingFallbackCommission,
        mode,
        form,
        onSubmit,
        isSaving,
        openCreate,
        openEdit,
        closeForm,
        ventureToDelete,
        requestDelete,
        cancelDelete,
        confirmDelete,
        isDeleting,
        feedbackMessage,
        clearFeedback,
        actionError,
    } = useStudentVentures();

    return (
        <Box sx={{ maxWidth: 1100, mx: 'auto', px: 2, py: 6 }}>
            {onBack && (
                <MuiButton variant="text" onClick={onBack} sx={{ mb: 2 }}>
                    ← Back
                </MuiButton>
            )}

            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 3 }}
            >
                <Box>
                    <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                        My ventures
                    </Typography>
                    <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                        Create, update, and manage the services you offer on UCE Trade.
                    </Typography>
                </Box>

                {mode === 'list' && (
                    <Button fullWidth={false} onClick={openCreate}>
                        + New venture
                    </Button>
                )}
            </Stack>

            {feedbackMessage && (
                <Alert severity="success" onClose={clearFeedback} sx={{ mb: 2.5 }}>
                    {feedbackMessage}
                </Alert>
            )}

            {isShowingCachedOnError && (
                <Alert
                    severity="warning"
                    sx={{ mb: 2.5 }}
                    action={
                        <MuiButton color="inherit" size="small" onClick={retryLoad} disabled={isFetching}>
                            Retry
                        </MuiButton>
                    }
                >
                    We could not reach the server. Showing your cached ventures.
                </Alert>
            )}

            {mode === 'list' ? (
                <>
                    {isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                            <CircularProgress aria-label="Loading ventures" />
                        </Box>
                    ) : isApiDownWithoutCache ? (
                        <Paper variant="outlined" sx={{ p: 4, borderRadius: 4 }}>
                            <Alert
                                severity="error"
                                action={
                                    <MuiButton color="inherit" size="small" onClick={retryLoad} disabled={isFetching}>
                                        Retry
                                    </MuiButton>
                                }
                            >
                                We could not load your ventures because the server is currently unavailable. Please try
                                again later.
                            </Alert>
                        </Paper>
                    ) : (
                        <StudentVenturesList
                            ventures={ventures}
                            onCreate={openCreate}
                            onEdit={openEdit}
                            onDelete={requestDelete}
                        />
                    )}
                </>
            ) : (
                <VentureForm
                    mode={mode}
                    form={form}
                    categories={categories}
                    commissionPreview={commissionPreview}
                    isFallbackCommission={isUsingFallbackCommission}
                    isSaving={isSaving}
                    onSubmit={onSubmit}
                    onCancel={closeForm}
                />
            )}

            <DeleteVentureDialog
                venture={ventureToDelete}
                isDeleting={isDeleting}
                errorMessage={actionError}
                onCancel={cancelDelete}
                onConfirm={confirmDelete}
            />
        </Box>
    );
}
