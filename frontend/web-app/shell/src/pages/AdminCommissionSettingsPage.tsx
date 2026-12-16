import { Alert, Box, Button as MuiButton, CircularProgress, Paper, Typography } from '@mui/material';
import CommissionSettingsForm from '../components/organisms/CommissionSettingsForm';
import { useCommissionSettings } from '../hooks/useCommissionSettings';

type Props = {
    onBack?: () => void;
};

// Admin commission settings page (UT-137, UT-138, US-21, FR-38).
export default function AdminCommissionSettingsPage({ onBack }: Props) {
    const {
        settings,
        isLoading,
        isError,
        isFetching,
        errorMessage,
        retry,
        form,
        onSubmit,
        isSaving,
        saved,
        clearSaved,
    } = useCommissionSettings();

    return (
        <Box sx={{ maxWidth: 1100, mx: 'auto', px: 2, py: 6 }}>
            {onBack && (
                <MuiButton variant="text" onClick={onBack} sx={{ mb: 2 }}>
                    ← Back
                </MuiButton>
            )}

            <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                Platform commission settings
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
                Configure the platform commission percentage applied to new UCE Trade ventures and purchases.
            </Typography>

            {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                    <CircularProgress aria-label="Loading commission settings" />
                </Box>
            ) : isError || !settings ? (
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
                <CommissionSettingsForm
                    settings={settings}
                    form={form}
                    onSubmit={onSubmit}
                    isSaving={isSaving}
                    saved={saved}
                    onDismissSaved={clearSaved}
                />
            )}
        </Box>
    );
}
