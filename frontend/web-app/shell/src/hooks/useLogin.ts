import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type Login } from '../model/login';
import { login, InvalidCredentialsError } from '../api/authApi';
import { useSessionStore } from './useSessionStore';

// Login ViewModel: validates the form, calls login() and saves the user and token
// in the global Zustand session store (UT-116), so every screen can read them.
export function useLogin(onSuccess?: () => void) {
    const startSession = useSessionStore((state) => state.login);
    const form = useForm<Login>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = form.handleSubmit(async (data) => {
        try {
            const { user, accessToken } = await login(data);
            startSession(user, accessToken);
            onSuccess?.();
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
