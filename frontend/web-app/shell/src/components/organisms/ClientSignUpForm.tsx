import { Alert, Link, Paper, Typography } from '@mui/material';
import FormField from '../molecules/FormField';
import Button from '../atoms/Button';
import AccountTypeSelector from '../molecules/AccountTypeSelector';
import { useClientSignUp } from '../../hooks/useClientSignUp';

type Props = {
    onSelectStudent?: () => void;
    onLogin?: () => void;
};

export default function ClientSignUpForm({ onSelectStudent, onLogin }: Props) {
    const { form, onSubmit, success } = useClientSignUp();
    const { formState: { errors, isSubmitting } } = form;

    return (
        <Paper variant="outlined" sx={{ p: 4, borderRadius: 4, width: '100%', maxWidth: 440 }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                Create your account
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Sign up with your personal email to discover and buy from UCE ventures as a Client.
            </Typography>
            <AccountTypeSelector value="client" onChange={(v) => v === 'student' && onSelectStudent?.()} />

            {success ? (
                <Alert severity="success" sx={{ mt: 3 }}>Your Client account was created.</Alert>
            ) : (
                <form onSubmit={onSubmit} noValidate>
                    <FormField form={form} name="fullName" label="Full name" placeholder="Your full name" />
                    <FormField form={form} name="email" label="Email" type="email" placeholder="name@gmail.com"
                               hint="Use a personal email (Gmail, Outlook…)" />
                    <FormField form={form} name="password" label="Password" type="password" />
                    <FormField form={form} name="confirmPassword" label="Confirm password" type="password" />
                    {errors.root && <Alert severity="error" sx={{ mt: 2 }}>{errors.root.message}</Alert>}
                    <Button type="submit" disabled={isSubmitting} sx={{ mt: 3 }}>Sign up</Button>
                </form>
            )}

            <Typography variant="body2" sx={{ mt: 2 }}>
                Already have an account?{' '}
                <Link component="button" type="button" underline="hover" onClick={onLogin}>Log in</Link>            </Typography>
        </Paper>
    );
}