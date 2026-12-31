import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keycloak } from '../config/keycloak';
import { syncSession } from '../api/authApi';

vi.mock('../config/keycloak', () => ({
    keycloak: {
        token: 'fake-token',
        refreshToken: 'fake-refresh',
        login: vi.fn(),
        clearToken: vi.fn(),
    },
}));

const mockSyncUser = {
    id: 'user-1',
    fullName: 'Cristofer Calero',
    email: 'cristofer@uce.edu.ec',
    role: 'UCE_STUDENT',
};

describe('syncSession (UT-122)', () => {
    const fetchMock = vi.fn<typeof fetch>();

    beforeEach(() => {
        keycloak.token = 'fake-token';
        vi.stubGlobal('fetch', fetchMock);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.resetAllMocks();
    });

    it('includes avatarUrl from GET /api/v1/users/me after syncing session', async () => {
        fetchMock
            .mockResolvedValueOnce(
                new Response(JSON.stringify(mockSyncUser), { status: 200 }),
            )
            .mockResolvedValueOnce(
                new Response(JSON.stringify({ avatarUrl: 'https://cdn.example.com/avatar.jpg' }), {
                    status: 200,
                }),
            );

        const result = await syncSession();

        expect(result.user.avatarUrl).toBe('https://cdn.example.com/avatar.jpg');
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('keeps login working without avatarUrl when GET /api/v1/users/me fails', async () => {
        fetchMock
            .mockResolvedValueOnce(
                new Response(JSON.stringify(mockSyncUser), { status: 200 }),
            )
            .mockRejectedValueOnce(new Error('Network error'));

        const result = await syncSession();

        expect(result.user.id).toBe('user-1');
        expect(result.user.avatarUrl).toBeUndefined();
    });
});
