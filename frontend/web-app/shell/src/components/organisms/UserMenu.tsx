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
    onOpenModeration?: () => void;
    onOpenCommission?: () => void;
    loggingOut?: boolean;
};

export default function UserMenu({ user, onLogout, onOpenProfile, onOpenVentures, onOpenModeration, onOpenCommission, loggingOut = false }: Props) {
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
            {user.role === 'UCE_ADMIN' && onOpenModeration && (
                <Button onClick={onOpenModeration} sx={{ mt: 3 }}>
                    Pending ventures review
                </Button>
            )}
            {user.role === 'UCE_ADMIN' && onOpenCommission && (
                <Button variant="outlined" onClick={onOpenCommission} sx={{ mt: 2 }}>
                    Commission settings
                </Button>
            )}
            {onOpenProfile && (
                <Button
                    variant={onOpenVentures || onOpenModeration ? 'outlined' : 'contained'}
                    onClick={onOpenProfile}
                    sx={{ mt: onOpenVentures || onOpenModeration ? 2 : 3 }}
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