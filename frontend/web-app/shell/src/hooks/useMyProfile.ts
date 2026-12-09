import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createProfileSchema, type ProfileForm, type UserProfile } from '../model/profile';
import { getMyProfile, updateMyProfile } from '../api/profileApi';
import { ValidationError } from '../api/authApi';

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
    const [saved, setSaved] = useState(false);

    // GET /api/v1/users/me (cached by TanStack Query)
    const { data: profile, isLoading, isError } = useQuery({
        queryKey: ['users', 'me'],
        queryFn: getMyProfile,
    });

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

    const onSubmit = form.handleSubmit((data) => {
        setSaved(false);
        mutation.mutate(data);
    });

    return { profile, isLoading, isError, isStudent, form, onSubmit, isSaving: mutation.isPending, saved };
}