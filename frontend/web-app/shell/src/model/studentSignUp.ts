import { z } from 'zod';

export const studentSignUpSchema = z.object({
    fullName: z.string().min(3, 'Enter your full name'),
    email: z
        .string()
        .email('Enter a valid email')
        .refine((v) => v.toLowerCase().endsWith('@uce.edu.ec'), 'Only @uce.edu.ec emails are allowed'),
    password: z.string().min(8, 'Password must have at least 8 characters'),
});

export type StudentSignUp = z.infer<typeof studentSignUpSchema>;