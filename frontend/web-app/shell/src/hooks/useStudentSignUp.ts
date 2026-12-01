import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { studentSignUpSchema, type StudentSignUp } from '../model/studentSignUp';
import { registerStudent, DuplicateEmailError } from '../api/authApi';

export function useStudentSignUp() {
    const [success, setSuccess] = useState(false);
    const form = useForm<StudentSignUp>({ resolver: zodResolver(studentSignUpSchema) });

    const onSubmit = form.handleSubmit(async (data) => {
        try {
            await registerStudent(data);
            setSuccess(true);
        } catch (e) {
            if (e instanceof DuplicateEmailError) {
                form.setError('email', { message: e.message });
            } else {
                form.setError('root', { message: 'Something went wrong. Try again.' });
            }
        }
    });

    return { form, onSubmit, success };
}