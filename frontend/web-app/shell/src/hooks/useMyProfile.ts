import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createProfileSchema, type ProfileForm, type UserProfile } from '../model/profile';
import { getMyProfile, removeAvatar, updateMyProfile, uploadAvatar } from '../api/profileApi';
import { ValidationError } from '../api/authApi';
import { useSessionStore } from './useSessionStore';

// null from the API becomes '' in the form inputs
const toForm = (p?: UserProfile): ProfileForm => ({
    fullName: p?.fullName ?? '',
    faculty: p?.faculty ?? '',
    bio: p?.bio ?? '',
    phone: p?.phone ?? '',
    avatarUrl: p?.avatarUrl ?? '',
});

export function useMyProfile() {
    const queryClient = useQueryClient();
    const updateSessionUser = useSessionStore((state) => state.updateUser);
    const [saved, setSaved] = useState(false);
    const [avatarError, setAvatarError] = useState<string | null>(null);

    // GET /api/v1/users/me (cached by TanStack Query)
    const { data: profile, isLoading, isError } = useQuery({
        queryKey: ['users', 'me'],
        queryFn: getMyProfile,
    });

    useEffect(() => {
        if (profile) {
            updateSessionUser({ avatarUrl: profile.avatarUrl });
        }
    }, [profile, updateSessionUser]);

    const isStudent = profile?.role === 'UCE_STUDENT';

    const form = useForm<ProfileForm>({
        resolver: zodResolver(createProfileSchema(isStudent)),
        values: toForm(profile), // fills the form when the profile arrives
    });

    // PUT /api/v1/users/me
    const mutation = useMutation({
        mutationFn: updateMyProfile,
        onSuccess: (updated) => {
            queryClient.setQueryData(['users', 'me'], updated);
            updateSessionUser({ fullName: updated.fullName, avatarUrl: updated.avatarUrl });
            setSaved(true);
        },
        onError: (e) => {
            if (e instanceof ValidationError) {
                // 400: show each back-end error under its field
                const fields = Object.entries(e.fieldErrors);
                if (fields.length === 0) form.setError('root', { message: e.message });
                fields.forEach(([field, message]) =>
                    form.setError(field as keyof ProfileForm, { message }),
                );
            } else {
                form.setError('root', { message: 'Something went wrong. Try again.' });
            }
        },
    });

    // POST /api/v1/users/me/avatar (US-28 / UT-122)
    const uploadAvatarMutation = useMutation({
        mutationFn: (file: File) => uploadAvatar(file),
        onSuccess: (updated) => {
            setAvatarError(null);
            queryClient.setQueryData(['users', 'me'], updated);
            updateSessionUser({ avatarUrl: updated.avatarUrl });
            form.setValue('avatarUrl', updated.avatarUrl ?? '');
            setSaved(true);
        },
        onError: (e) => {
            setSaved(false);
            setAvatarError(e instanceof Error ? e.message : 'Could not upload photo. Try again.');
        },
    });

    // DELETE /api/v1/users/me/avatar (US-28 / UT-122)
    const removeAvatarMutation = useMutation({
        mutationFn: removeAvatar,
        onSuccess: () => {
            setAvatarError(null);
            queryClient.setQueryData<UserProfile | undefined>(['users', 'me'], (prev) =>
                prev ? { ...prev, avatarUrl: null } : prev,
            );
            updateSessionUser({ avatarUrl: null });
            form.setValue('avatarUrl', '');
            setSaved(true);
        },
        onError: (e) => {
            setSaved(false);
            setAvatarError(e instanceof Error ? e.message : 'Could not remove photo. Try again.');
        },
    });

    const onSubmit = form.handleSubmit((data) => {
        setSaved(false);
        setAvatarError(null);
        mutation.mutate(data);
    });

    const onUploadAvatar = (file: File) => {
        setSaved(false);
        setAvatarError(null);
        uploadAvatarMutation.mutate(file);
    };

    const onRemoveAvatar = () => {
        setSaved(false);
        setAvatarError(null);
        removeAvatarMutation.mutate();
    };

    return {
        profile,
        isLoading,
        isError,
        isStudent,
        form,
        onSubmit,
        isSaving: mutation.isPending,
        saved,
        onUploadAvatar,
        onRemoveAvatar,
        isUploadingAvatar: uploadAvatarMutation.isPending,
        isRemovingAvatar: removeAvatarMutation.isPending,
        avatarError,
        clearAvatarError: () => setAvatarError(null),
    };
}
