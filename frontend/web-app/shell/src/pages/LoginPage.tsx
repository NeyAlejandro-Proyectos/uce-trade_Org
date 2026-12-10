import { Box } from '@mui/material';
import LoginForm from '../components/organisms/LoginForm';

type Props = {
    onSignUp: () => void;
    sessionError?: string | null;
};

// After a successful Keycloak login the session store changes and App shows the home screen
export default function LoginPage({ onSignUp, sessionError }: Props) {
    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
            <LoginForm onSignUp={onSignUp} sessionError={sessionError} />
        </Box>
    );
}