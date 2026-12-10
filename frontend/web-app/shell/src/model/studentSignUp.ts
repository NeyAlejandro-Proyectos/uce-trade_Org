import { z } from 'zod';

export const studentSignUpSchema = z
    .object({
        fullName: z
            .string()
            .trim()
            .min(2, 'Full name must have at least 2 characters')
            .max(100, 'Full name must have at most 100 characters'),
        email: z
            .string()
            .trim()
            .email('Enter a valid email')
            .refine((v) => v.toLowerCase().endsWith('@uce.edu.ec'), 'Only @uce.edu.ec emails are allowed. Use Client sign-up for other emails.'),
        faculty: z.string().trim().min(1, 'Faculty is required'),
        password: z
            .string()
            .min(8, 'Password must have at least 8 characters')
            .regex(/[A-Z]/, 'Password must include an uppercase letter')
            .regex(/[a-z]/, 'Password must include a lowercase letter')
            .regex(/[0-9]/, 'Password must include a number'),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
    });

export type StudentSignUp = z.infer<typeof studentSignUpSchema>;