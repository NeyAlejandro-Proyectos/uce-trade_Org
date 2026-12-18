import { z } from 'zod';

// What GET /api/v1/users/me returns (UT-96)
export interface UserProfile {
    id: string;
    email: string;
    role: 'UCE_STUDENT' | 'UCE_CLIENT' | 'UCE_ADMIN';
    fullName: string;
    faculty: string | null;
    bio: string | null;
    phone: string | null;
    avatarUrl: string | null;
    updatedAt: string | null;
}

// Rules for the 5 editable fields (PUT /api/v1/users/me)
export const createProfileSchema = (isStudent: boolean) =>
    z.object({
        fullName: z
            .string()
            .trim()
            .min(1, 'Full name is required')
            .max(150, 'Full name must have at most 150 characters'),
        faculty: z
            .string()
            .trim()
            .max(150, 'Faculty must have at most 150 characters')
            .refine((v) => !isStudent || v.length > 0, 'Faculty is required for students'),
        bio: z
            .string()
            .trim()
            .max(500, 'Bio must have at most 500 characters'),
        phone: z
            .string()
            .trim()
            .refine((v) => v === '' || /^09[0-9]{8}$/.test(v), 'Enter a valid phone: 10 digits starting with 09'),
        avatarUrl: z
            .string()
            .trim()
            .max(500, 'Avatar URL must have at most 500 characters')
            .refine((v) => v === '' || v.startsWith('https://'), 'Avatar URL must start with https://'),
    });

export type ProfileForm = z.infer<ReturnType<typeof createProfileSchema>>;