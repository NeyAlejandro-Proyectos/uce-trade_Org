import { Box } from '@mui/material';
import UserMenu from '../components/organisms/UserMenu';
import type { Session } from '../model/login';

type Props = {
    session: Session;
    onLogout: () => void;
    loggingOut: boolean;
};

// Placeholder home shown after login until the marketplace screens exist
export default function HomePage({ session, onLogout, loggingOut }: Props) {
    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
            <UserMenu session={session} onLogout={onLogout} loggingOut={loggingOut} />
        </Box>
    );
}
