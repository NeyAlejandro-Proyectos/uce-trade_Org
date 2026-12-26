import { describe, expect, it } from 'vitest';
import { createProfileSchema } from '../model/profile';

describe('Profile Zod schema', () => {
    it('requires faculty for students and validates Ecuadorian mobile phone format', () => {
        const studentSchema = createProfileSchema(true);

        const missingFaculty = studentSchema.safeParse({
            fullName: 'Sofía Andrade',
            faculty: '',
            bio: 'Student entrepreneur',
            phone: '0991234567',
            avatarUrl: 'https://example.com/avatar.png',
        });
        expect(missingFaculty.success).toBe(false);

        const badPhone = studentSchema.safeParse({
            fullName: 'Sofía Andrade',
            faculty: 'FICA',
            bio: '',
            phone: '0991234',
            avatarUrl: '',
        });
        expect(badPhone.success).toBe(false);

        const valid = studentSchema.safeParse({
            fullName: 'Sofía Andrade',
            faculty: 'FICA',
            bio: '',
            phone: '0991234567',
            avatarUrl: 'https://example.com/avatar.png',
        });
        expect(valid.success).toBe(true);
    });

    it('allows empty faculty for clients and enforces https:// for avatar URL', () => {
        const clientSchema = createProfileSchema(false);

        const httpAvatar = clientSchema.safeParse({
            fullName: 'Ana Pérez',
            faculty: '',
            bio: '',
            phone: '',
            avatarUrl: 'http://example.com/avatar.png',
        });
        expect(httpAvatar.success).toBe(false);

        const valid = clientSchema.safeParse({
            fullName: 'Ana Pérez',
            faculty: '',
            bio: '',
            phone: '',
            avatarUrl: '',
        });
        expect(valid.success).toBe(true);
    });
});
