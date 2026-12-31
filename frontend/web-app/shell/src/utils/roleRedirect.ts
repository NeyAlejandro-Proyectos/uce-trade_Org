import type { UserRole } from '../model/session';

const ROLE_HOME_PATH: Record<UserRole, string> = {
    UCE_STUDENT: '/student/dashboard',
    UCE_CLIENT: '/home',
    UCE_ADMIN: '/admin/dashboard',
};

// Returns the default authenticated route for a synced user role (UT-133, Front-end Architecture).
// Client-side role routing is for UX only; authorization is enforced server-side (US03-R2).
export function getRoleHomePath(role: UserRole): string {
    return ROLE_HOME_PATH[role];
}
