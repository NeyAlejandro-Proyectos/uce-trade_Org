import { Box } from '@mui/material';
import UserMenu from '../components/organisms/UserMenu';
import { useSessionStore } from '../hooks/useSessionStore';
import { useLogout } from '../hooks/useLogout';

// Placeholder home shown after login until the marketplace screens exist
export default function HomePage() {
    const user = useSessionStore((state) => state.user);
    const { logout, loggingOut } = useLogout();

    if (!user) {
        return null;
    }

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
            <UserMenu user={user} onLogout={logout} loggingOut={loggingOut} />
        </Box>
    );
}
