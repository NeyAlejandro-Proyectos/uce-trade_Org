import { Box } from '@mui/material';
import UserMenu from '../components/organisms/UserMenu';
import { useSessionStore } from '../hooks/useSessionStore';
import { useLogout } from '../hooks/useLogout';
import { useState } from 'react';
import ProfilePage from './ProfilePage';
import AdminPendingVenturesPage from './AdminPendingVenturesPage';

// Placeholder home shown after login until the marketplace screens exist
export default function HomePage() {
    const user = useSessionStore((state) => state.user);
    const { logout, loggingOut } = useLogout();
    const [activeView, setActiveView] = useState<'menu' | 'profile' | 'moderation'>('menu');

    if (!user) {
        return null;
    }
    if (activeView === 'profile') {
        return <ProfilePage onBack={() => setActiveView('menu')} />;
    }
    if (activeView === 'moderation' && user.role === 'UCE_ADMIN') {
        return <AdminPendingVenturesPage onBack={() => setActiveView('menu')} />;
    }

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
            <UserMenu
                user={user}
                onLogout={logout}
                onOpenProfile={() => setActiveView('profile')}
                onOpenModeration={user.role === 'UCE_ADMIN' ? () => setActiveView('moderation') : undefined}
                loggingOut={loggingOut}
            />
        </Box>
    );
}
