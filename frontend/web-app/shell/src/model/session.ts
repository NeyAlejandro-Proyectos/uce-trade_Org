export type UserRole = 'UCE_STUDENT' | 'UCE_CLIENT' | 'UCE_ADMIN';

export interface SessionUser{
    id: string;
    fullName: string;
    email: string;
    role: UserRole;
    avatarUrl?: string | null;
}