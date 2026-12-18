import { Alert, Link, Paper, Typography } from '@mui/material';
import FormField from '../molecules/FormField';
import Button from '../atoms/Button';
import { useLogin } from '../../hooks/useLogin';

type Props = {
    onSignUp?: () => void;
    // Error from the session bootstrap, for example when the API could not sync the user
    sessionError?: string | null;
};

// Login (UT-24): the email is validated here; the password is typed on the Keycloak
// login page (Authorization Code + PKCE, NFR-01).
export default function LoginForm({ onSignUp, sessionError }: Props) {
    const { form, onSubmit } = useLogin();
    const { formState: { errors, isSubmitting } } = form;
    const message = errors.root?.message ?? sessionError;

    return (
        <Paper variant="outlined" sx={{ p: 4, borderRadius: 4, width: '100%', maxWidth: 440 }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                Welcome back
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Log in to buy services and manage your ventures.
            </Typography>

            <form onSubmit={onSubmit} noValidate>
                <FormField form={form} name="email" label="Email" type="email" placeholder="name@uce.edu.ec" />
                <Typography variant="caption" color="text.secondary">
                    You will type your password on the secure UCE Trade sign-in page.
                </Typography>
                {message && <Alert severity="error" sx={{ mt: 2 }}>{message}</Alert>}
                <Button type="submit" disabled={isSubmitting} sx={{ mt: 3 }}>Continue</Button>
            </form>

            <Typography variant="body2" sx={{ mt: 2 }}>
                Don't have an account?{' '}
                <Link component="button" type="button" underline="hover" onClick={onSignUp}>Sign up</Link>
            </Typography>
        </Paper>
    );
}