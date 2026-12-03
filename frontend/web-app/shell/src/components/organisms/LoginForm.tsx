import { Alert, Link, Paper, Typography } from '@mui/material';
import FormField from '../molecules/FormField';
import Button from '../atoms/Button';
import { useLogin } from '../../hooks/useLogin';
import type { Session } from '../../model/login';

type Props = {
    onSuccess?: (session: Session) => void;
    onSignUp?: () => void;
};

export default function LoginForm({ onSuccess = () => {}, onSignUp }: Props) {
    const { form, onSubmit } = useLogin(onSuccess);
    const { formState: { errors, isSubmitting } } = form;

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
                <FormField form={form} name="password" label="Password" type="password" />
                {errors.root && <Alert severity="error" sx={{ mt: 2 }}>{errors.root.message}</Alert>}
                <Button type="submit" disabled={isSubmitting} sx={{ mt: 3 }}>Log in</Button>
            </form>

            <Typography variant="body2" sx={{ mt: 2 }}>
                Don't have an account?{' '}
                <Link component="button" type="button" underline="hover" onClick={onSignUp}>Sign up</Link>
            </Typography>
        </Paper>
    );
}
