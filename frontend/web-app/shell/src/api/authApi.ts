import type { StudentSignUp } from '../model/studentSignUp';
import type { ClientSignUp } from '../model/clientSignUp';
import type { Login, LoginResult } from '../model/login';
import type { SessionUser } from '../model/session';

export class DuplicateEmailError extends Error {}

export class InvalidCredentialsError extends Error {}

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
// Login and logout (UT-90)
// Temporary mock until the Keycloak login from UT-91 is ready. Only these two
// functions change when the real endpoint is connected.
// Demo accounts (password Uce12345):
//   student@uce.edu.ec -> UCE Student
//   client@gmail.com   -> UCE Client
// ---------------------------------------------------------------------------
const DEMO_PASSWORD = 'Uce12345';

const DEMO_USERS: Record<string, SessionUser> = {
    'student@uce.edu.ec': {
        id: '00000000-0000-0000-0000-000000000001',
        email: 'student@uce.edu.ec',
        fullName: 'Demo Student',
        role: 'UCE_STUDENT',
    },
    'client@gmail.com': {
        id: '00000000-0000-0000-0000-000000000002',
        email: 'client@gmail.com',
        fullName: 'Demo Client',
        role: 'UCE_CLIENT',
    },
};

export async function login(data: Login): Promise<LoginResult> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const user = DEMO_USERS[data.email.trim().toLowerCase()];
    if (!user || data.password !== DEMO_PASSWORD) {
        throw new InvalidCredentialsError('Incorrect email or password.');
    }
    return { user, accessToken: 'demo-access-token' };
}

export async function logout(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 200));
}
