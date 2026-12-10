import { z } from 'zod';
import type { SessionUser } from './session';

// Login step 1 (UT-24): the email is validated here and sent to Keycloak as login_hint.
// The password is typed only on the Keycloak login page (NFR-01).
export const loginSchema = z.object({
    email: z.string().trim().email('Enter a valid email'),
});

export type Login = z.infer<typeof loginSchema>;

// What a successful Keycloak login returns after POST /api/v1/auth/sync;
// it is saved in the Zustand session store (UT-116)
export type LoginResult = {
    user: SessionUser;
    accessToken: string;
};