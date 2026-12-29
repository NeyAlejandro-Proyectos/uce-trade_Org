// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppNavBar } from '../components/organisms/AppNavBar';
import {
    AVATAR_COMPRESSION_OPTIONS,
    AVATAR_INVALID_TYPE_MESSAGE,
    AVATAR_TOO_LARGE_MESSAGE,
    MAX_AVATAR_BYTES,
    removeAvatar,
    uploadAvatar,
} from '../api/profileApi';
import { ValidationError } from '../api/authApi';
import { keycloak } from '../config/keycloak';
import { useSessionStore } from '../hooks/useSessionStore';
import type { UserProfile } from '../model/profile';
import ProfilePage from '../pages/ProfilePage';
import {
    resetImageCompressorCache,
    type WasmImageCompressorModule,
} from '../utils/imageCompressor';

const BASE_PROFILE: UserProfile = {
    id: 'user-1',
    email: 'sofia@uce.edu.ec',
    role: 'UCE_STUDENT',
    fullName: 'Sofía Andrade',
    faculty: 'FICA',
    bio: 'Student entrepreneur',
    phone: '0991234567',
    avatarUrl: null,
    updatedAt: '2026-12-27T12:00:00Z',
};

const UPDATED_AVATAR_URL = 'https://media.ucetrade.edu.ec/avatars/user-1/new.jpg';

function createFile(name: string, size: number, type: string): File {
    const bytes = new Uint8Array(size);
    bytes.fill(9);
    return new File([bytes], name, { type });
}

function renderProfileWithNav() {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    return render(
        <QueryClientProvider client={queryClient}>
            <AppNavBar />
            <ProfilePage />
        </QueryClientProvider>,
    );
}

describe('Avatar upload & removal (US-28 / UT-122)', () => {
    beforeEach(() => {
        resetImageCompressorCache();
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        vi.spyOn(keycloak, 'updateToken').mockResolvedValue(true);
        keycloak.token = 'mock-jwt-token';
        useSessionStore.getState().login(
            {
                id: 'user-1',
                fullName: 'Sofía Andrade',
                email: 'sofia@uce.edu.ec',
                role: 'UCE_STUDENT',
                avatarUrl: null,
            },
            'mock-jwt-token',
        );
    });

    afterEach(() => {
        useSessionStore.getState().logout();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('compresses with max 512x512 and 2 MB before calling POST /api/v1/users/me/avatar', async () => {
        const compressedBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
        const compressSpy = vi.fn().mockReturnValue(compressedBytes);
        const loadModule = vi.fn().mockResolvedValue({
            default: vi.fn().mockResolvedValue(undefined),
            compress_image: compressSpy,
        } satisfies WasmImageCompressorModule);

        const fetchMock = vi.fn().mockResolvedValue(
            new Response(JSON.stringify({ ...BASE_PROFILE, avatarUrl: UPDATED_AVATAR_URL }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            }),
        );
        vi.stubGlobal('fetch', fetchMock);

        const updated = await uploadAvatar(createFile('photo.png', 4096, 'image/png'), { loadModule });

        expect(AVATAR_COMPRESSION_OPTIONS.maxWidth).toBe(512);
        expect(AVATAR_COMPRESSION_OPTIONS.maxHeight).toBe(512);
        expect(AVATAR_COMPRESSION_OPTIONS.maxBytes).toBe(MAX_AVATAR_BYTES);
        expect(compressSpy).toHaveBeenCalledWith(expect.any(Uint8Array), 512, 2_000_000);

        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(url).toContain('/api/v1/users/me/avatar');
        expect(init.method).toBe('POST');
        expect(init.body).toBeInstanceOf(FormData);
        expect((init.body as FormData).get('file')).toBeInstanceOf(File);
        expect(updated.avatarUrl).toBe(UPDATED_AVATAR_URL);
    });

    it('rejects unsupported MIME types client-side without calling the API', async () => {
        const fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);

        await expect(
            uploadAvatar(createFile('fake.jpg', 1024, 'application/pdf')),
        ).rejects.toMatchObject({
            name: 'Error',
            message: AVATAR_INVALID_TYPE_MESSAGE,
        });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('rejects oversized files (>2 MB) when Wasm cannot load without calling the API', async () => {
        const fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);

        const failingLoader = vi.fn().mockRejectedValue(new Error('Wasm unavailable'));

        await expect(
            uploadAvatar(createFile('huge.jpg', MAX_AVATAR_BYTES + 1, 'image/jpeg'), {
                loadModule: failingLoader,
            }),
        ).rejects.toBeInstanceOf(ValidationError);
        await expect(
            uploadAvatar(createFile('huge.jpg', MAX_AVATAR_BYTES + 1, 'image/jpeg'), {
                loadModule: failingLoader,
            }),
        ).rejects.toThrow(AVATAR_TOO_LARGE_MESSAGE);

        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('surfaces 400 VALIDATION_ERROR detail from the backend', async () => {
        const loadModule = vi.fn().mockResolvedValue({
            default: vi.fn().mockResolvedValue(undefined),
            compress_image: vi.fn().mockReturnValue(new Uint8Array([0xff, 0xd8, 0xff])),
        } satisfies WasmImageCompressorModule);

        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(
                new Response(
                    JSON.stringify({ code: 'VALIDATION_ERROR', detail: AVATAR_TOO_LARGE_MESSAGE }),
                    { status: 400, headers: { 'Content-Type': 'application/problem+json' } },
                ),
            ),
        );

        await expect(
            uploadAvatar(createFile('photo.jpg', 1024, 'image/jpeg'), { loadModule }),
        ).rejects.toThrow(AVATAR_TOO_LARGE_MESSAGE);
    });

    it('maps 400 default, 401, 503, and generic upload errors and rejects oversized compressed output', async () => {
        const oversizedLoader = vi.fn().mockResolvedValue({
            default: vi.fn().mockResolvedValue(undefined),
            compress_image: vi.fn().mockReturnValue(new Uint8Array(MAX_AVATAR_BYTES + 1)),
        } satisfies WasmImageCompressorModule);
        const fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);

        await expect(
            uploadAvatar(createFile('photo.jpg', 1024, 'image/jpeg'), { loadModule: oversizedLoader }),
        ).rejects.toThrow(AVATAR_TOO_LARGE_MESSAGE);
        expect(fetchMock).not.toHaveBeenCalled();

        resetImageCompressorCache();
        const okLoader = vi.fn().mockResolvedValue({
            default: vi.fn().mockResolvedValue(undefined),
            compress_image: vi.fn().mockReturnValue(new Uint8Array([0xff, 0xd8, 0xff])),
        } satisfies WasmImageCompressorModule);

        fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 400 }));
        await expect(
            uploadAvatar(createFile('photo.jpg', 1024, 'image/jpeg'), { loadModule: okLoader }),
        ).rejects.toThrow(AVATAR_INVALID_TYPE_MESSAGE);

        fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 401 }));
        await expect(
            uploadAvatar(createFile('photo.jpg', 1024, 'image/jpeg'), { loadModule: okLoader }),
        ).rejects.toThrow('Your session expired. Please sign in again.');

        fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 503 }));
        await expect(
            uploadAvatar(createFile('photo.jpg', 1024, 'image/jpeg'), { loadModule: okLoader }),
        ).rejects.toThrow('Photo storage is temporarily unavailable. Please try again later.');

        fetchMock.mockResolvedValueOnce(new Response('not json', { status: 500 }));
        await expect(
            uploadAvatar(createFile('photo.jpg', 1024, 'image/jpeg'), { loadModule: okLoader }),
        ).rejects.toThrow('Could not upload photo. Try again.');
    });

    it('calls DELETE /api/v1/users/me/avatar on removeAvatar and maps 401/500 errors', async () => {
        const fetchMock = vi
            .fn()
            .mockResolvedValueOnce(new Response(null, { status: 204 }))
            .mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 401 }))
            .mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 500 }));
        vi.stubGlobal('fetch', fetchMock);

        await removeAvatar();
        await expect(removeAvatar()).rejects.toThrow('Your session expired. Please sign in again.');
        await expect(removeAvatar()).rejects.toThrow('Could not remove photo. Try again.');

        expect(fetchMock).toHaveBeenCalledTimes(3);
        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(url).toContain('/api/v1/users/me/avatar');
        expect(init.method).toBe('DELETE');
    });

    it('updates profile and navbar avatars on upload, shows error for invalid file, and shows initials after removal', async () => {
        const fetchMock = vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url.endsWith('/api/v1/users/me') && (!init?.method || init.method === 'GET')) {
                return new Response(JSON.stringify(BASE_PROFILE), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' },
                });
            }
            if (url.endsWith('/api/v1/users/me/avatar') && init?.method === 'POST') {
                return new Response(JSON.stringify({ ...BASE_PROFILE, avatarUrl: UPDATED_AVATAR_URL }), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' },
                });
            }
            if (url.endsWith('/api/v1/users/me/avatar') && init?.method === 'DELETE') {
                return new Response(null, { status: 204 });
            }
            return new Response(null, { status: 404 });
        });
        vi.stubGlobal('fetch', fetchMock);

        renderProfileWithNav();

        await waitFor(() => expect(screen.getByTestId('profile-avatar')).toBeTruthy());
        expect(screen.getByTestId('profile-avatar').textContent).toBe('SA');
        expect(screen.getByTestId('navbar-avatar').textContent).toBe('SA');

        const input = screen.getByTestId('profile-photo-input') as HTMLInputElement;
        expect(input.accept).toBe('image/jpeg,image/png,image/webp');

        // Invalid file shows inline alert
        fireEvent.change(input, {
            target: { files: [createFile('doc.pdf', 100, 'application/pdf')] },
        });
        await waitFor(() => expect(screen.getByRole('alert').textContent).toContain(AVATAR_INVALID_TYPE_MESSAGE));

        // Valid upload updates both profile avatar and navbar avatar without reload
        fireEvent.change(input, {
            target: { files: [createFile('me.jpg', 512, 'image/jpeg')] },
        });
        await waitFor(() => {
            expect(screen.getByTestId('profile-avatar').querySelector('img')?.getAttribute('src')).toBe(
                UPDATED_AVATAR_URL,
            );
            expect(screen.getByTestId('navbar-avatar').querySelector('img')?.getAttribute('src')).toBe(
                UPDATED_AVATAR_URL,
            );
        });

        // Clicking "Remove photo" opens confirmation dialog without calling DELETE (US-28 AC5)
        const removeBtn = screen.getByRole('button', { name: 'Remove photo' }) as HTMLButtonElement;
        await waitFor(() => expect(removeBtn.disabled).toBe(false));
        fireEvent.click(removeBtn);

        const dialog = await screen.findByRole('dialog');
        expect(within(dialog).getByText(/remove profile photo/i)).toBeTruthy();

        const deleteCalls = () =>
            fetchMock.mock.calls.filter(
                ([url, init]) =>
                    String(url).endsWith('/api/v1/users/me/avatar') &&
                    (init as RequestInit | undefined)?.method === 'DELETE',
            );
        expect(deleteCalls()).toHaveLength(0);

        // Cancelling closes the dialog and does NOT call DELETE
        fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
        expect(deleteCalls()).toHaveLength(0);
        expect(screen.getByTestId('profile-avatar').querySelector('img')?.getAttribute('src')).toBe(
            UPDATED_AVATAR_URL,
        );

        // Confirming calls DELETE, clears avatar and restores initials in both places
        fireEvent.click(removeBtn);
        const confirmDialog = await screen.findByRole('dialog');
        fireEvent.click(within(confirmDialog).getByRole('button', { name: 'Confirm' }));

        await waitFor(() => {
            expect(deleteCalls()).toHaveLength(1);
            expect(screen.getByTestId('profile-avatar').querySelector('img')).toBeNull();
            expect(screen.getByTestId('profile-avatar').textContent).toBe('SA');
            expect(screen.getByTestId('navbar-avatar').querySelector('img')).toBeNull();
            expect(screen.getByTestId('navbar-avatar').textContent).toBe('SA');
        });
    });
});
