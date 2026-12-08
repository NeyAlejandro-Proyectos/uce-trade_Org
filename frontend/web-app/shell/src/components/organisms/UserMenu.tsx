import { Paper, Typography } from '@mui/material';
import Button from '../atoms/Button';
import type { SessionUser } from '../../model/session';

const ROLE_LABEL: Record<SessionUser['role'], string> = {
    UCE_STUDENT: 'UCE Student',
    UCE_CLIENT: 'UCE Client',
    UCE_ADMIN: 'UCE Admin',
};

type Props = {
    user: SessionUser;
    onLogout: () => void;
    loggingOut?: boolean;
};

export default function UserMenu({ user, onLogout, loggingOut = false }: Props) {
    return (
        <Paper variant="outlined" sx={{ p: 4, borderRadius: 4, width: '100%', maxWidth: 440 }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                Hello, {user.fullName}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {user.email} · {ROLE_LABEL[user.role]}
            </Typography>
            <Button variant="outlined" onClick={onLogout} disabled={loggingOut} sx={{ mt: 3 }}>
                Log out
            </Button>
        </Paper>
    );
}
