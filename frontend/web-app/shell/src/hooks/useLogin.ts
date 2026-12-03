import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type Login, type Session } from '../model/login';
import { login, InvalidCredentialsError } from '../api/authApi';

export function useLogin(onSuccess: (session: Session) => void) {
    const form = useForm<Login>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = form.handleSubmit(async (data) => {
        try {
            const session = await login(data);
            onSuccess(session);
        } catch (e) {
            if (e instanceof InvalidCredentialsError) {
                // Wrong email or password: keep the email, clear only the password
                form.resetField('password');
                form.setError('root', { message: e.message });
            } else {
                // API down or unexpected error
                form.setError('root', { message: 'Something went wrong. Try again.' });
            }
        }
    });

    return { form, onSubmit };
}
