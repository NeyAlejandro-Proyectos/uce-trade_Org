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
    onOpenProfile?: () => void;
    onOpenVentures?: () => void;
    loggingOut?: boolean;
};

export default function UserMenu({ user, onLogout, onOpenProfile, onOpenVentures, loggingOut = false }: Props) {
    return (
        <Paper variant="outlined" sx={{ p: 4, borderRadius: 4, width: '100%', maxWidth: 440 }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                Hello, {user.fullName}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {user.email} · {ROLE_LABEL[user.role]}
            </Typography>
            {user.role === 'UCE_STUDENT' && onOpenVentures && (
                <Button onClick={onOpenVentures} sx={{ mt: 3 }}>
                    My ventures
                </Button>
            )}
            {onOpenProfile && (
                <Button
                    variant={user.role === 'UCE_STUDENT' && onOpenVentures ? 'outlined' : 'contained'}
                    onClick={onOpenProfile}
                    sx={{ mt: user.role === 'UCE_STUDENT' && onOpenVentures ? 2 : 3 }}
                >
                    My profile
                </Button>
            )}
            <Button variant="outlined" onClick={onLogout} disabled={loggingOut} sx={{ mt: 2 }}>
                Log out
            </Button>
        </Paper>
    );
}
