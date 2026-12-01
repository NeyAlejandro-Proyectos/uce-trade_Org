import { Alert } from '@mui/material';
import FormField from '../molecules/FormField';
import Button from '../atoms/Button';
import { useStudentSignUp } from '../../hooks/useStudentSignUp';

export default function StudentSignUpForm() {
    const { form, onSubmit, success } = useStudentSignUp();
    const { formState: { errors, isSubmitting } } = form;

    if (success) {
        return <Alert severity="success">Your UCE Student account was created.</Alert>;
    }

    return (
        <form onSubmit={onSubmit} noValidate>
            <FormField form={form} name="fullName" label="Full name" />
            <FormField form={form} name="email" label="UCE email" type="email" />
            <FormField form={form} name="faculty" label="Faculty" />
            <FormField form={form} name="password" label="Password" type="password" />
            <FormField form={form} name="confirmPassword" label="Confirm password" type="password" />
            {errors.root && <Alert severity="error">{errors.root.message}</Alert>}
            <Button type="submit" disabled={isSubmitting} sx={{ mt: 2 }}>Sign up</Button>
        </form>
    );
}