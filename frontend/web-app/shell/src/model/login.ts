import { z } from 'zod';
import type { SessionUser } from './session';

export const loginSchema = z.object({
    email: z.string().trim().email('Enter a valid email'),
    password: z.string().min(1, 'Password is required'),
});

export type Login = z.infer<typeof loginSchema>;

// What a successful login returns; it is saved in the Zustand session store (UT-116)
export type LoginResult = {
    user: SessionUser;
    accessToken: string;
};
