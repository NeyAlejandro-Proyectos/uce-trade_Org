import { beforeEach, describe, expect, it } from 'vitest';
import { useSessionStore } from '../hooks/useSessionStore';

describe('useSessionStore', () => {
    beforeEach(() => {
        useSessionStore.getState().logout();
    });

    it('starts with an empty session', () => {
        const state = useSessionStore.getState();
        expect(state.user).toBeNull();
        expect(state.accessToken).toBeNull();
    });

    it('stores user and accessToken on login and clears both on logout', () => {
        const user = {
            id: 'user-1',
            fullName: 'Sofía Andrade',
            email: 'sandrade@uce.edu.ec',
            role: 'UCE_STUDENT' as const,
        };

        useSessionStore.getState().login(user, 'jwt-token-value');
        expect(useSessionStore.getState().user).toEqual(user);
        expect(useSessionStore.getState().accessToken).toBe('jwt-token-value');

        useSessionStore.getState().logout();
        expect(useSessionStore.getState().user).toBeNull();
        expect(useSessionStore.getState().accessToken).toBeNull();
    });
});
