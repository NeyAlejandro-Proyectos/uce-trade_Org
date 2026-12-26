import { describe, expect, it } from 'vitest';
import { loginSchema } from '../model/login';
import { studentSignUpSchema } from '../model/studentSignUp';
import { clientSignUpSchema } from '../model/clientSignUp';

describe('Authentication Zod schemas', () => {
    it('accepts valid login email and trims whitespace', () => {
        const result = loginSchema.safeParse({ email: '  student@uce.edu.ec  ' });
        expect(result.success).toBe(true);
        if (result.success) {
            expect(result.data.email).toBe('student@uce.edu.ec');
        }
    });

    it('rejects malformed login email', () => {
        const result = loginSchema.safeParse({ email: 'not-an-email' });
        expect(result.success).toBe(false);
    });

    it('requires @uce.edu.ec institutional email for student sign-up', () => {
        const invalid = studentSignUpSchema.safeParse({
            fullName: 'Sofía Andrade',
            email: 'sofia@gmail.com',
            faculty: 'Facultad de Ingeniería y Ciencias Aplicadas',
            password: 'Password1',
            confirmPassword: 'Password1',
        });
        expect(invalid.success).toBe(false);

        const valid = studentSignUpSchema.safeParse({
            fullName: 'Sofía Andrade',
            email: 'sandrade@uce.edu.ec',
            faculty: 'Facultad de Ingeniería y Ciencias Aplicadas',
            password: 'Password1',
            confirmPassword: 'Password1',
        });
        expect(valid.success).toBe(true);
    });

    it('allows personal or institutional emails for client sign-up and enforces password match', () => {
        const valid = clientSignUpSchema.safeParse({
            fullName: 'Ana Pérez',
            email: 'ana.perez@gmail.com',
            password: 'Password1',
            confirmPassword: 'Password1',
        });
        expect(valid.success).toBe(true);

        const mismatch = clientSignUpSchema.safeParse({
            fullName: 'Ana Pérez',
            email: 'ana.perez@gmail.com',
            password: 'Password1',
            confirmPassword: 'Password2',
        });
        expect(mismatch.success).toBe(false);
    });
});
