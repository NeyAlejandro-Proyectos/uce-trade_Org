import { useState } from 'react';
import StudentSignUpPage from './pages/StudentSignUpPage';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import { useSessionStore } from './hooks/useSessionStore';

type Screen = 'login' | 'signup';

export default function App() {
    // The signed-in user lives in the global Zustand store (UT-116)
    const user = useSessionStore((state) => state.user);
    const [screen, setScreen] = useState<Screen>('login');

    if (user) {
        return <HomePage />;
    }
    if (screen === 'signup') {
        return <StudentSignUpPage onLogin={() => setScreen('login')} />;
    }
    return <LoginPage onSignUp={() => setScreen('signup')} />;
}
