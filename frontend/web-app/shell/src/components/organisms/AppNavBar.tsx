import { AppBar, Avatar, Box, Toolbar, Typography } from '@mui/material';
import { EnvBadge } from '../atoms/EnvBadge';
import { useSessionStore } from '../../hooks/useSessionStore';

function initials(name: string) {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join('');
}

export function AppNavBar() {
    const user = useSessionStore((state) => state.user);

    return (
        <AppBar position="static" color="default" elevation={1}>
            <Toolbar sx={{ gap: 1.5, minHeight: 56 }}>
                <Typography
                    variant="h6"
                    component="div"
                    sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}
                >
                    UCE Trade
                </Typography>
                <EnvBadge />
                <Box sx={{ flexGrow: 1 }} />
                {user && (
                    <Avatar
                        src={user.avatarUrl ?? undefined}
                        alt={user.fullName || user.email}
                        data-testid="navbar-avatar"
                        sx={{
                            width: 34,
                            height: 34,
                            bgcolor: '#FDF3DC',
                            color: 'primary.main',
                            fontWeight: 700,
                            fontSize: 13,
                        }}
                    >
                        {initials(user.fullName || user.email)}
                    </Avatar>
                )}
            </Toolbar>
        </AppBar>
    );
}
