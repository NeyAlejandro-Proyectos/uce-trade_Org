import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { bootstrapSession } from './useAuthBootstrap';
import { useSessionStore } from './useSessionStore';
import { getRoleHomePath } from '../utils/roleRedirect';

// Callback ViewModel (UT-133): finishes the Keycloak PKCE flow on /auth/callback,
// synchronizes the user via POST /api/v1/auth/sync, populates the Zustand session
// store, and redirects to the home route for the user's role.
export function useAuthCallback() {
    const navigate = useNavigate();
    const user = useSessionStore((state) => state.user);
    const startSession = useSessionStore((state) => state.login);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            void navigate(getRoleHomePath(user.role), { replace: true });
            return;
        }

        let active = true;

        bootstrapSession()
            .then((result) => {
                if (!active) return;
                if (!result) {
                    setError('Could not complete sign-in. Please log in again.');
                    setLoading(false);
                    return;
                }
                startSession(result.user, result.accessToken);
                void navigate(getRoleHomePath(result.user.role), { replace: true });
            })
            .catch(() => {
                if (!active) return;
                setError('Could not start your session. Try again.');
                setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [navigate, startSession, user]);

    const retryLogin = () => navigate('/login', { replace: true });

    return { loading, error, retryLogin };
}
