import { Alert, Link, Paper, Typography } from '@mui/material';
import FormField from '../molecules/FormField';
import Button from '../atoms/Button';
import AccountTypeSelector from '../molecules/AccountTypeSelector';
import { useStudentSignUp } from '../../hooks/useStudentSignUp';

type Props = {
    onSelectClient?: () => void;
    onLogin?: () => void;
};

export default function StudentSignUpForm({ onSelectClient, onLogin }: Props) {
    const { form, onSubmit, success } = useStudentSignUp();
    const { formState: { errors, isSubmitting } } = form;

    return (
        <Paper variant="outlined" sx={{ p: 4, borderRadius: 4, width: '100%', maxWidth: 440 }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                Create your account
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Sign up with your @uce.edu.ec email to sell your ventures as a Student.
                <AccountTypeSelector value="student" onChange={(v) => v === 'client' && onSelectClient?.()} />
            </Typography>

            {success ? (
                <Alert severity="success" sx={{ mt: 3 }}>Your UCE Student account was created.</Alert>
            ) : (
                <form onSubmit={onSubmit} noValidate>
                    <FormField form={form} name="fullName" label="Full name" placeholder="Your full name" />
                    <FormField form={form} name="email" label="Email" type="email" placeholder="name@uce.edu.ec"
                               hint="Use your @uce.edu.ec email to get the Student role" />
                    <FormField form={form} name="faculty" label="Faculty" placeholder="Your faculty" />
                    <FormField form={form} name="password" label="Password" type="password" />
                    <FormField form={form} name="confirmPassword" label="Confirm password" type="password" />
                    {errors.root && <Alert severity="error" sx={{ mt: 2 }}>{errors.root.message}</Alert>}
                    <Button type="submit" disabled={isSubmitting} sx={{ mt: 3 }}>Sign up</Button>
                </form>
            )}

            <Typography variant="body2" sx={{ mt: 2 }}>
                Already have an account?{' '}
                <Link component="button" type="button" underline="hover" onClick={onLogin}>Log in</Link>
            </Typography>
        </Paper>
    );
}