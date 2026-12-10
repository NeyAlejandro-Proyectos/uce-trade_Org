import { useEffect, useState } from 'react';
import { initKeycloak } from '../config/keycloak';
import { syncSession } from '../api/authApi';
import type { LoginResult } from '../model/login';
import { useSessionStore } from './useSessionStore';

// Runs only once per page load, even if React StrictMode mounts App twice,
// so POST /api/v1/auth/sync is not called twice.
let bootstrap: Promise<LoginResult | null> | null = null;

function bootstrapSession(): Promise<LoginResult | null> {
    bootstrap ??= initKeycloak().then((authenticated) => (authenticated ? syncSession() : null));
    return bootstrap;
}

// Session bootstrap ViewModel (UT-24): when the app loads, keycloak-js checks whether
// the user is coming back from the Keycloak login page. If so, the user is synchronized
// with the API (US03-R3) and saved in the Zustand session store (UT-116).
export function useAuthBootstrap() {
    const startSession = useSessionStore((state) => state.login);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        bootstrapSession()
            .then((result) => {
                if (result) startSession(result.user, result.accessToken);
            })
            .catch(() => setError('Could not start your session. Try again.'))
            .finally(() => setLoading(false));
    }, [startSession]);

    return { loading, error };
}