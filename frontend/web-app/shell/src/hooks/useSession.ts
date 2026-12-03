import { useState } from 'react';
import type { Session } from '../model/login';
import { logout as logoutRequest } from '../api/authApi';

export function useSession() {
    const [session, setSession] = useState<Session | null>(null);
    const [loggingOut, setLoggingOut] = useState(false);

    const logout = async () => {
        setLoggingOut(true);
        try {
            await logoutRequest();
        } finally {
            setSession(null);
            setLoggingOut(false);
        }
    };

    return { session, startSession: setSession, logout, loggingOut };
}
