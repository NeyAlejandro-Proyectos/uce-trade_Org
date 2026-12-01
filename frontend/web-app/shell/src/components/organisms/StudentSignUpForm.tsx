import { Alert } from '@mui/material';
import TextInput from '../atoms/TextInput';
import Button from '../atoms/Button';
import { useStudentSignUp } from '../../hooks/useStudentSignUp';
import type { StudentSignUp } from '../../model/studentSignUp';

export default function StudentSignUpForm() {
    const { form, onSubmit, success } = useStudentSignUp();
    const { register, formState: { errors, isSubmitting } } = form;

    const field = (name: keyof StudentSignUp) => {
        const { ref, ...rest } = register(name);
        return { ...rest, inputRef: ref, error: !!errors[name], helperText: errors[name]?.message };
    };

    if (success) {
        return <Alert severity="success">Your UCE Student account was created.</Alert>;
    }

    return (
        <form onSubmit={onSubmit} noValidate>
            <TextInput label="Full name" {...field('fullName')} />
            <TextInput label="UCE email" type="email" {...field('email')} />
            <TextInput label="Password" type="password" {...field('password')} />
            {errors.root && <Alert severity="error">{errors.root.message}</Alert>}
            <Button type="submit" disabled={isSubmitting} sx={{ mt: 2 }}>Sign up</Button>
        </form>
    );
}