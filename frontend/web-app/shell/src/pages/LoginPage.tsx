import { Box } from '@mui/material';
import LoginForm from '../components/organisms/LoginForm';
import type { Session } from '../model/login';

type Props = {
    onSuccess: (session: Session) => void;
    onSignUp: () => void;
};

export default function LoginPage({ onSuccess, onSignUp }: Props) {
    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
            <LoginForm onSuccess={onSuccess} onSignUp={onSignUp} />
        </Box>
    );
}
