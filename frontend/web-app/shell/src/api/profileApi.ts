import type { ProfileForm, UserProfile } from '../model/profile';
import { ValidationError } from './authApi';

// Temporary mock until UT-96 (GET/PUT /api/v1/users/me) is merged and the login (UT-90) gives us a token
let mockProfile: UserProfile = {
    id: '8f14e45f-ea9a-4b12-9c31-1029384756ab',
    email: 'kdmoralesv@uce.edu.ec',
    role: 'UCE_STUDENT',
    fullName: 'Karina Morales',
    faculty: 'Facultad de Ingeniería y Ciencias Aplicadas',
    bio: null,
    phone: null,
    avatarUrl: null,
    updatedAt: null,
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The PUT replaces the 5 fields, so we always send all of them; empty text becomes null
const toPayload = (data: ProfileForm) => ({
    fullName: data.fullName.trim(),
    faculty: data.faculty.trim() || null,
    bio: data.bio.trim() || null,
    phone: data.phone.trim() || null,
    avatarUrl: data.avatarUrl.trim() || null,
});

export async function getMyProfile(): Promise<UserProfile> {
    await wait(500);
    return mockProfile;
}

export async function updateMyProfile(data: ProfileForm): Promise<UserProfile> {
    await wait(500);
    const payload = toPayload(data);

    // Simulates a 400 from the back-end, to test the field errors
    if (payload.phone === '0900000000') {
        throw new ValidationError('Request validation failed', { phone: 'Phone number is not valid' });
    }

    mockProfile = { ...mockProfile, ...payload, updatedAt: new Date().toISOString() };
    return mockProfile;
}