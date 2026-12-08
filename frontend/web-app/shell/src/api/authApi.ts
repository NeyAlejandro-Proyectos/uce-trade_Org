import type { StudentSignUp } from '../model/studentSignUp';
import type { ClientSignUp } from '../model/clientSignUp';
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