import { Box } from '@mui/material';
import LoginForm from '../components/organisms/LoginForm';

type Props = {
    onSignUp: () => void;
};

// After a successful login the session store changes and App shows the home screen
export default function LoginPage({ onSignUp }: Props) {
    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
            <LoginForm onSignUp={onSignUp} />
        </Box>
    );
}
