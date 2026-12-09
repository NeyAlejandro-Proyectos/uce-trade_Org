import { Box } from '@mui/material';
import UserMenu from '../components/organisms/UserMenu';
import { useSessionStore } from '../hooks/useSessionStore';
import { useLogout } from '../hooks/useLogout';
import { useState } from 'react';
import ProfilePage from './ProfilePage';

// Placeholder home shown after login until the marketplace screens exist
export default function HomePage() {
    const user = useSessionStore((state) => state.user);
    const { logout, loggingOut } = useLogout();
    const [showProfile, setShowProfile] = useState(false);

    if (!user) {
        return null;
    }
    if (showProfile) {
        return <ProfilePage onBack={() => setShowProfile(false)} />;
    }

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
            <UserMenu user={user} onLogout={logout} onOpenProfile={() => setShowProfile(true)} loggingOut={loggingOut} />
        </Box>
    );
}
