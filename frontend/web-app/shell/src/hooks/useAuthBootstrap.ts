import { useEffect, useState } from 'react';
import { keycloak, initKeycloak } from '../config/keycloak';
import { syncSession } from '../api/authApi';
import type { LoginResult } from '../model/login';
import { useSessionStore } from './useSessionStore';

// Runs only once per page load, even if React StrictMode mounts App twice,
// so POST /api/v1/auth/sync is not called twice.
let bootstrap: Promise<LoginResult | null> | null = null;

export function bootstrapSession(): Promise<LoginResult | null> {
    bootstrap ??= initKeycloak()
        .then((authenticated) => {
            if (!authenticated || !keycloak.token) return null;
            keepTokenFresh();
            return syncSession();
        })
        .catch((err) => {
            bootstrap = null;
            throw err;
        });
    return bootstrap;
}

export function resetAuthBootstrap() {
    bootstrap = null;
}

// Renews the access token when it expires (updateToken(30), Front-end Architecture) and
// keeps the copy in the session store up to date. If the Keycloak session has ended,
// the local session is cleared and the app returns to the login screen (US-03).
function keepTokenFresh() {
    keycloak.onTokenExpired = () => {
        keycloak
            .updateToken(30)
            .then(() => {
                if (keycloak.token) {
                    useSessionStore.setState({ accessToken: keycloak.token });
                }
            })
            .catch(() => useSessionStore.getState().logout());
    };
}

// Session bootstrap ViewModel (UT-24): when the app loads, keycloak-js checks whether
// the user is coming back from the Keycloak login page. If so, the user is synchronized
// with the API (US03-R3) and saved in the Zustand session store (UT-116).
export function useAuthBootstrap(enabled = true) {
    const user = useSessionStore((state) => state.user);
    const startSession = useSessionStore((state) => state.login);
    const [loading, setLoading] = useState(enabled && !user);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!enabled || user) {
            setLoading(false);
            return;
        }
        bootstrapSession()
            .then((result) => {
                if (result) startSession(result.user, result.accessToken);
            })
            .catch(() => setError('Could not start your session. Try again.'))
            .finally(() => setLoading(false));
    }, [enabled, startSession, user]);

    return { loading, error };
}