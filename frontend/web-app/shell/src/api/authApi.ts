import type { StudentSignUp } from '../model/studentSignUp';

export class DuplicateEmailError extends Error {}

// Temporary mock until the endpoint from UT-87 is ready
export async function registerStudent(data: StudentSignUp): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (data.email.toLowerCase() === 'taken@uce.edu.ec') {
        throw new DuplicateEmailError('This email is already registered');
    }
}