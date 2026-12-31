// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getCommissionSettings, updateCommissionSettings } from '../api/commissionSettingsApi';
import { useAuthCallback } from '../hooks/useAuthCallback';
import { bootstrapSession } from '../hooks/useAuthBootstrap';
import { useCommissionSettings } from '../hooks/useCommissionSettings';
import { useSessionStore } from '../hooks/useSessionStore';

const navigate = vi.hoisted(() => vi.fn());

vi.mock('react-router', () => ({ useNavigate: () => navigate }));
vi.mock('../hooks/useAuthBootstrap', () => ({ bootstrapSession: vi.fn() }));
vi.mock('../api/commissionSettingsApi', () => ({
    getCommissionSettings: vi.fn(),
    updateCommissionSettings: vi.fn(),
}));

const STUDENT = {
    id: 'user-1',
    fullName: 'Test Student',
    email: 'student@uce.edu.ec',
    role: 'UCE_STUDENT' as const,
    avatarUrl: null,
};

afterEach(cleanup);

describe('useAuthCallback', () => {
    beforeEach(() => {
        navigate.mockReset();
        useSessionStore.setState({ user: null });
    });

    it('redirects a user who already has a session', () => {
        useSessionStore.setState({ user: STUDENT });

        renderHook(() => useAuthCallback());

        expect(navigate).toHaveBeenCalledWith('/student/dashboard', { replace: true });
    });

    it('starts the session and redirects after the Keycloak login', async () => {
        vi.mocked(bootstrapSession).mockResolvedValue({ user: STUDENT, accessToken: 'test-token' });

        renderHook(() => useAuthCallback());

        await waitFor(() =>
            expect(navigate).toHaveBeenCalledWith('/student/dashboard', { replace: true }),
        );
        expect(useSessionStore.getState().user).toEqual(STUDENT);
    });
});

describe('useCommissionSettings', () => {
    it('saves the commission and refreshes the public value', async () => {
        vi.mocked(getCommissionSettings).mockResolvedValue({ commissionPercentage: 10 });
        vi.mocked(updateCommissionSettings).mockResolvedValue({ commissionPercentage: 12.5 });
        const queryClient = new QueryClient();
        const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        );

        const { result } = renderHook(() => useCommissionSettings(), { wrapper });
        await waitFor(() => expect(result.current.settings?.commissionPercentage).toBe(10));

        act(() => result.current.form.setValue('commissionPercentage', '12.5'));
        await act(() => result.current.onSubmit());

        await waitFor(() => expect(result.current.saved).toBe(true));
        expect(updateCommissionSettings).toHaveBeenCalledWith(12.5);
        expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['config', 'commission'] });
    });
});