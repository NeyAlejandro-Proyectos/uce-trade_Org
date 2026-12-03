import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().trim().email('Enter a valid email'),
    password: z.string().min(1, 'Password is required'),
});

export type Login = z.infer<typeof loginSchema>;

export type UserRole = 'UCE_STUDENT' | 'UCE_CLIENT' | 'UCE_ADMIN';

// Signed-in user kept in memory while the app is open
export type Session = {
    email: string;
    fullName: string;
    role: UserRole;
};
