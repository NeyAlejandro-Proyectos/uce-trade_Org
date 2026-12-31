import type { StudentSignUp } from '../model/studentSignUp';
import type { ClientSignUp } from '../model/clientSignUp';
import type { LoginResult } from '../model/login';
import type { UserRole } from '../model/session';
import { keycloak } from '../config/keycloak';
import { isNativeApp, nativeLogin } from '../config/nativeAuth';

export class DuplicateEmailError extends Error {}

export class ValidationError extends Error {
    constructor(message: string, public fieldErrors: Record<string, string> = {}) {
        super(message);
    }
}

const API_URL = import.meta.env.VITE_API_URL ?? '';

export async function registerStudent(data: StudentSignUp): Promise<void> {
    const response = await fetch(`${API_URL}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            fullName: data.fullName.trim(),
            email: data.email.trim().toLowerCase(),
            password: data.password,
            faculty: data.faculty.trim(),
            accountType: 'STUDENT',
        }),
    });

    if (response.ok) return; // 201 Created

    // The back-end answers errors in RFC 7807 format (application/problem+json)
    const problem = await response.json().catch(() => ({}));

    if (response.status === 409) {
        throw new DuplicateEmailError('An account with this email already exists.');
    }
    if (response.status === 400) {
        throw new ValidationError(problem.detail ?? 'Request validation failed', problem.errors ?? {});
    }
    throw new Error('Something went wrong. Try again.');
}

export async function registerClient(data: ClientSignUp): Promise<void> {
    const response = await fetch(`${API_URL}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            fullName: data.fullName.trim(),
            email: data.email.trim().toLowerCase(),
            password: data.password,
            accountType: 'CLIENT',
        }),
    });

    if (response.ok) return; // 201 Created

    const problem = await response.json().catch(() => ({}));

    if (response.status === 409) {
        throw new DuplicateEmailError('An account with this email already exists.');
    }
    if (response.status === 400) {
        throw new ValidationError(problem.detail ?? 'Request validation failed', problem.errors ?? {});
    }
    throw new Error('Something went wrong. Try again.');
}

// ---------------------------------------------------------------------------
// Login and logout with Keycloak OIDC (UT-24, NFR-01)
// The password is typed only on the Keycloak login page (Authorization Code + PKCE),
// never in this app. The access token stays in memory inside keycloak-js.
// ---------------------------------------------------------------------------

// Sends the user to the Keycloak login page with the email already filled in
// (OIDC login_hint). Keycloak redirects back to /auth/callback with a one-time
// code that initKeycloak() exchanges for tokens via PKCE (UT-24, UT-133).
// On Android (UT-173) the login opens in the system browser and returns through the app scheme.
export async function login(email: string): Promise<void> {
    const loginHint = email.trim().toLowerCase();
    if (isNativeApp()) {
        await nativeLogin(loginHint);
        return;
    }
    await keycloak.login({
        loginHint,
        redirectUri: `${window.location.origin}/auth/callback`,
    });
}

type SyncUserResponse = {
    id: string;
    fullName: string;
    email: string;
    role: UserRole;
};

type MeResponse = {
    avatarUrl?: string | null;
};

// Creates or updates the local user from the verified JWT claims (US03-R3)
// and hydrates avatarUrl from /users/me so the navbar shows it right after login (UT-122).
export async function syncSession(): Promise<LoginResult> {
    const accessToken = keycloak.token;
    if (!accessToken) {
        throw new Error('No Keycloak session.');
    }
    const response = await fetch(`${API_URL}/api/v1/auth/sync`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) {
        throw new Error('Something went wrong. Try again.');
    }
    const body: SyncUserResponse = await response.json();

    let avatarUrl: string | null | undefined;
    try {
        const meResponse = await fetch(`${API_URL}/api/v1/users/me`, {
            headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (meResponse.ok) {
            const me: MeResponse = await meResponse.json();
            avatarUrl = me.avatarUrl;
        }
    } catch {
        // Keep login working with initials if fetching the avatar fails (UT-122)
    }

    return {
        user: {
            id: body.id,
            fullName: body.fullName,
            email: body.email,
            role: body.role,
            avatarUrl,
        },
        accessToken,
    };
}

// Ends the Keycloak session through the API (US03-R4). The tokens are always
// cleared from memory, even if the request fails.
export async function logout(): Promise<void> {
    try {
        if (keycloak.token) {
            await fetch(`${API_URL}/api/v1/auth/logout`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${keycloak.token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ refreshToken: keycloak.refreshToken }),
            });
        }
    } finally {
        await keycloak.clearToken();
    }
}