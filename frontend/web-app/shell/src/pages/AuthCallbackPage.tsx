import { Box } from '@mui/material';
import AuthCallbackCard from '../components/organisms/AuthCallbackCard';
import { useAuthCallback } from '../hooks/useAuthCallback';

// /auth/callback route page (UT-133): binds the PKCE callback ViewModel to AuthCallbackCard.
export default function AuthCallbackPage() {
    const { loading, error, retryLogin } = useAuthCallback();

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
            <AuthCallbackCard loading={loading} error={error} onRetryLogin={retryLogin} />
        </Box>
    );
}
