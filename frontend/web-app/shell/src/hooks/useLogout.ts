import { useState } from 'react';
import { logout as logoutRequest } from '../api/authApi';
import { resetAuthBootstrap } from './useAuthBootstrap';
import { useSessionStore } from './useSessionStore';

// Logout ViewModel: ends the session in the API and always clears the Zustand session
// store (UT-116), even if the API call fails, so the app goes back to the login screen.
export function useLogout() {
    const clearSession = useSessionStore((state) => state.logout);
    const [loggingOut, setLoggingOut] = useState(false);

    const logout = async () => {
        setLoggingOut(true);
        try {
            await logoutRequest();
        } finally {
            resetAuthBootstrap();
            clearSession();
            setLoggingOut(false);
        }
    };

    return { logout, loggingOut };
}