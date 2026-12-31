import { Box } from '@mui/material';
import { useNavigate } from 'react-router';
import UserMenu from '../components/organisms/UserMenu';
import { useSessionStore } from '../hooks/useSessionStore';
import { useLogout } from '../hooks/useLogout';

// Placeholder home shown after login until the role-specific micro-frontends are mounted
export default function HomePage() {
    const navigate = useNavigate();
    const user = useSessionStore((state) => state.user);
    const { logout, loggingOut } = useLogout();

    if (!user) {
        return null;
    }

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
            <UserMenu
                user={user}
                onLogout={logout}
                onOpenProfile={() => navigate('/profile')}
                onOpenVentures={user.role === 'UCE_STUDENT' ? () => navigate('/student/ventures') : undefined}
                onOpenModeration={user.role === 'UCE_ADMIN' ? () => navigate('/admin/moderation') : undefined}
                onOpenCommission={user.role === 'UCE_ADMIN' ? () => navigate('/admin/settings') : undefined}
                loggingOut={loggingOut}
            />
        </Box>
    );
}
