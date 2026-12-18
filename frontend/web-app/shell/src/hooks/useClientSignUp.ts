import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { clientSignUpSchema, type ClientSignUp } from '../model/clientSignUp';
import { registerClient, DuplicateEmailError, ValidationError } from '../api/authApi';

export function useClientSignUp() {
    const [success, setSuccess] = useState(false);

    const form = useForm<ClientSignUp>({
        resolver: zodResolver(clientSignUpSchema),
    });

    const onSubmit = form.handleSubmit(async (data) => {
        try {
            await registerClient(data);
            setSuccess(true);
        } catch (e) {
            if (e instanceof DuplicateEmailError) {
                // 409: email already registered
                form.setError('email', { message: e.message });
            } else if (e instanceof ValidationError) {
                // 400: show each back-end error under its field
                const fields = Object.entries(e.fieldErrors);
                if (fields.length === 0) form.setError('root', { message: e.message });
                fields.forEach(([field, message]) =>
                    form.setError(field as keyof ClientSignUp, { message }),
                );
            } else {
                // API down or unexpected error
                form.setError('root', { message: 'Something went wrong. Try again.' });
            }
        }
    });

    return { form, onSubmit, success };
}