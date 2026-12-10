import { useState } from 'react';
import { Box, CircularProgress } from '@mui/material';
import StudentSignUpPage from './pages/StudentSignUpPage';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import { useSessionStore } from './hooks/useSessionStore';
import { useAuthBootstrap } from './hooks/useAuthBootstrap';

type Screen = 'login' | 'signup';

export default function App() {
    // The signed-in user lives in the global Zustand store (UT-116)
    const user = useSessionStore((state) => state.user);
    const [screen, setScreen] = useState<Screen>('login');

    // Waits for keycloak-js to process the return from the Keycloak login page (UT-24)
    const { loading, error } = useAuthBootstrap();

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
            </Box>
        );
    }
    if (user) {
        return <HomePage />;
    }
    if (screen === 'signup') {
        return <StudentSignUpPage onLogin={() => setScreen('login')} />;
    }
    return <LoginPage onSignUp={() => setScreen('signup')} sessionError={error} />;
}