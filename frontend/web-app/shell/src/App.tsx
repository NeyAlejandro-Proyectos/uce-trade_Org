import { useState } from 'react';
import StudentSignUpPage from './pages/StudentSignUpPage';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import { useSession } from './hooks/useSession';

type Screen = 'login' | 'signup';

export default function App() {
    const { session, startSession, logout, loggingOut } = useSession();
    const [screen, setScreen] = useState<Screen>('login');

    if (session) {
        return <HomePage session={session} onLogout={logout} loggingOut={loggingOut} />;
    }
    if (screen === 'signup') {
        return <StudentSignUpPage onLogin={() => setScreen('login')} />;
    }
    return <LoginPage onSuccess={startSession} onSignUp={() => setScreen('signup')} />;
}
