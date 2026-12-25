import { AppBar, Box, Toolbar, Typography } from '@mui/material';
import { EnvBadge } from '../atoms/EnvBadge';

export function AppNavBar() {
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
            </Toolbar>
        </AppBar>
    );
}