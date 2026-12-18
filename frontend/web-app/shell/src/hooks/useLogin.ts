import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type Login } from '../model/login';
import { login } from '../api/authApi';

// Login ViewModel (UT-24): validates the email with React Hook Form + Zod and sends
// the user to the Keycloak login page, where the password is typed (NFR-01).
export function useLogin() {
    const form = useForm<Login>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = form.handleSubmit(async (data) => {
        try {
            await login(data.email);
        } catch {
            // Keycloak is down or unreachable
            form.setError('root', { message: 'Could not reach the login service. Try again.' });
        }
    });

    return { form, onSubmit };
}