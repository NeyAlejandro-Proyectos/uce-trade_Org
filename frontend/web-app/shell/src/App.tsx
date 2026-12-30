import type { ReactNode } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import AuthCallbackPage from './pages/AuthCallbackPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import StudentSignUpPage from './pages/StudentSignUpPage';
import StudentVenturesPage from './pages/StudentVenturesPage';
import { useAuthBootstrap } from './hooks/useAuthBootstrap';
import { useSessionStore } from './hooks/useSessionStore';
import type { UserRole } from './model/session';
import { getRoleHomePath } from './utils/roleRedirect';
import { AppNavBar } from './components/organisms/AppNavBar';
import AdminPendingVenturesPage from './pages/AdminPendingVenturesPage';
import AdminCommissionSettingsPage from './pages/AdminCommissionSettingsPage';
import ExplorerPage from './pages/ExplorerPage';

type RoleGuardProps = {
    allowedRoles: UserRole[];
    children: ReactNode;
};

// UI-level route guard; server-side JWT role enforcement remains authoritative (US03-R2).
function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
    const user = useSessionStore((state) => state.user);
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    if (!allowedRoles.includes(user.role)) {
        return <Navigate to={getRoleHomePath(user.role)} replace />;
    }
    return <>{children}</>;
}

export default function App() {
    const location = useLocation();
    const navigate = useNavigate();
    const user = useSessionStore((state) => state.user);
    const isAuthCallback = location.pathname === '/auth/callback';

    // On /auth/callback, AuthCallbackPage owns the PKCE exchange and sync lifecycle (UT-133).
    const { loading, error } = useAuthBootstrap(!isAuthCallback);

    if (!isAuthCallback && loading) {
        return (
            <Box component="main" sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress aria-label="Loading" />
            </Box>
        );
    }

    const defaultPath = user ? getRoleHomePath(user.role) : '/login';

    return (
        <>
            {!isAuthCallback && <AppNavBar />}
            {/* Main landmark for screen readers (UT-159, WCAG 1.3.1) */}
            <Box component="main">
                <Routes>
                    <Route path="/auth/callback" element={<AuthCallbackPage />} />
                    <Route
                        path="/login"
                        element={
                            user ? (
                                <Navigate to={getRoleHomePath(user.role)} replace />
                            ) : (
                                <LoginPage onSignUp={() => navigate('/signup')} sessionError={error} />
                            )
                        }
                    />
                    <Route
                        path="/signup"
                        element={
                            user ? (
                                <Navigate to={getRoleHomePath(user.role)} replace />
                            ) : (
                                <StudentSignUpPage onLogin={() => navigate('/login')} />
                            )
                        }
                    />
                    {/* Public catalog: no sign-in required (US-07) */}
                    <Route path="/explorer" element={<ExplorerPage />} />
                    <Route
                        path="/student/dashboard"
                        element={
                            <RoleGuard allowedRoles={['UCE_STUDENT']}>
                                <HomePage />
                            </RoleGuard>
                        }
                    />
                    <Route
                        path="/student/ventures"
                        element={
                            <RoleGuard allowedRoles={['UCE_STUDENT']}>
                                <StudentVenturesPage onBack={() => navigate(defaultPath)} />
                            </RoleGuard>
                        }
                    />
                    <Route
                        path="/home"
                        element={
                            <RoleGuard allowedRoles={['UCE_CLIENT', 'UCE_STUDENT', 'UCE_ADMIN']}>
                                <HomePage />
                            </RoleGuard>
                        }
                    />
                    <Route
                        path="/admin/dashboard"
                        element={
                            <RoleGuard allowedRoles={['UCE_ADMIN']}>
                                <HomePage />
                            </RoleGuard>
                        }
                    />
                    <Route
                        path="/admin/moderation"
                        element={
                            <RoleGuard allowedRoles={['UCE_ADMIN']}>
                                <AdminPendingVenturesPage onBack={() => navigate(defaultPath)} />
                            </RoleGuard>
                        }
                    />
                    <Route
                        path="/admin/settings"
                        element={
                            <RoleGuard allowedRoles={['UCE_ADMIN']}>
                                <AdminCommissionSettingsPage onBack={() => navigate(defaultPath)} />
                            </RoleGuard>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <RoleGuard allowedRoles={['UCE_STUDENT', 'UCE_CLIENT', 'UCE_ADMIN']}>
                                <ProfilePage onBack={() => navigate(defaultPath)} />
                            </RoleGuard>
                        }
                    />
                    <Route path="*" element={<Navigate to={defaultPath} replace />} />
                </Routes>
            </Box>
        </>
    );
}