import { Alert, Box, CircularProgress, Paper, Typography } from '@mui/material';
import Button from '../atoms/Button';

type Props = {
    loading: boolean;
    error?: string | null;
    onRetryLogin?: () => void;
};

// Presentational card for the /auth/callback route (UT-133, Atomic Design organism).
export default function AuthCallbackCard({ loading, error, onRetryLogin }: Props) {
    return (
        <Paper variant="outlined" sx={{ p: 4, borderRadius: 4, width: '100%', maxWidth: 440 }}>
            {loading ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', py: 2 }}>
                    <CircularProgress aria-label="Signing in" />
                    <Typography variant="h5" component="h1" sx={{ fontWeight: 800, color: 'primary.main', mt: 3 }}>
                        Signing you in
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Completing your UCE Trade session. Please wait.
                    </Typography>
                </Box>
            ) : (
                <Box>
                    <Typography variant="h5" component="h1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                        Sign-in failed
                    </Typography>
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {error ?? 'Could not complete sign-in. Please try again.'}
                    </Alert>
                    {onRetryLogin && (
                        <Button onClick={onRetryLogin} sx={{ mt: 3 }}>
                            Back to login
                        </Button>
                    )}
                </Box>
            )}
        </Paper>
    );
}
