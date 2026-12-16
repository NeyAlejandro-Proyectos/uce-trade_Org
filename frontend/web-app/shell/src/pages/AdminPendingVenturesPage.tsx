import { Alert, Box, Button as MuiButton, Chip, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import ModerationDecisionDialog from '../components/organisms/ModerationDecisionDialog';
import PendingVenturesQueue from '../components/organisms/PendingVenturesQueue';
import { usePendingVentures } from '../hooks/usePendingVentures';

type Props = {
    onBack?: () => void;
};

// Admin pending ventures review screen (UT-141, US-16, FR-06, FR-07).
export default function AdminPendingVenturesPage({ onBack }: Props) {
    const {
        ventures,
        isLoading,
        isError,
        errorMessage,
        isFetching,
        retry,
        selectedVenture,
        selectedDecision,
        reason,
        setReason,
        reasonError,
        actionError,
        isSubmitting,
        openApprove,
        openReject,
        closeDecisionDialog,
        confirmDecision,
        feedbackMessage,
        clearFeedback,
    } = usePendingVentures();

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
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                        <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                            Pending ventures review
                        </Typography>
                        {!isLoading && !isError && (
                            <Chip
                                label={`${ventures.length} pending`}
                                size="small"
                                sx={{ bgcolor: '#EFB034', color: '#0D2149', fontWeight: 700, borderRadius: 999 }}
                            />
                        )}
                    </Stack>
                    <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                        Review student submissions and approve or reject them before publication.
                    </Typography>
                </Box>
            </Stack>

            {feedbackMessage && (
                <Alert severity="success" onClose={clearFeedback} sx={{ mb: 2.5 }}>
                    {feedbackMessage}
                </Alert>
            )}

            {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                    <CircularProgress aria-label="Loading pending ventures" />
                </Box>
            ) : isError ? (
                <Paper variant="outlined" sx={{ p: 4, borderRadius: 4 }}>
                    <Alert
                        severity="error"
                        action={
                            <MuiButton color="inherit" size="small" onClick={retry} disabled={isFetching}>
                                Retry
                            </MuiButton>
                        }
                    >
                        {errorMessage}
                    </Alert>
                </Paper>
            ) : (
                <PendingVenturesQueue ventures={ventures} onApprove={openApprove} onReject={openReject} />
            )}

            <ModerationDecisionDialog
                venture={selectedVenture}
                decision={selectedDecision}
                reason={reason}
                onReasonChange={setReason}
                reasonError={reasonError}
                actionError={actionError}
                isSubmitting={isSubmitting}
                onCancel={closeDecisionDialog}
                onConfirm={confirmDecision}
            />
        </Box>
    );
}
