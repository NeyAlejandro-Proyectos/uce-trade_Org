import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ValidationError } from '../api/authApi';
import { getCommissionSettings, updateCommissionSettings } from '../api/commissionSettingsApi';
import {
    commissionSettingsSchema,
    type CommissionSettingsFormValues,
} from '../model/commissionSettings';

const COMMISSION_SETTINGS_KEY = ['admin', 'settings', 'commission'] as const;

// Admin Commission Settings ViewModel (UT-137, US-21, FR-38, NFR-29).
export function useCommissionSettings() {
    const queryClient = useQueryClient();
    const [saved, setSaved] = useState(false);

    const query = useQuery({
        queryKey: COMMISSION_SETTINGS_KEY,
        queryFn: getCommissionSettings,
        retry: 1,
    });

    const form = useForm<CommissionSettingsFormValues>({
        resolver: zodResolver(commissionSettingsSchema),
        values: {
            commissionPercentage:
                query.data !== undefined ? String(query.data.commissionPercentage) : '',
        },
    });

    const mutation = useMutation({
        mutationFn: (values: CommissionSettingsFormValues) =>
            updateCommissionSettings(Number(values.commissionPercentage.trim())),
        onSuccess: (updated) => {
            queryClient.setQueryData(COMMISSION_SETTINGS_KEY, updated);
            void queryClient.invalidateQueries({ queryKey: ['config', 'commission'] });
            setSaved(true);
        },
        onError: (error) => {
            if (error instanceof ValidationError) {
                const fieldMessage =
                    error.fieldErrors.commissionPct ??
                    error.fieldErrors.commissionPercentage ??
                    error.message;
                form.setError('commissionPercentage', { message: fieldMessage });
                return;
            }
            form.setError('root', {
                message:
                    error instanceof Error && error.message && !error.message.includes('Failed to fetch')
                        ? error.message
                        : 'Could not reach the server. Please try again later.',
            });
        },
    });

    const onSubmit = form.handleSubmit((values) => {
        setSaved(false);
        mutation.mutate(values);
    });

    return {
        settings: query.data,
        isLoading: query.isLoading,
        isError: query.isError,
        isFetching: query.isFetching,
        errorMessage:
            query.error instanceof Error && query.error.message && !query.error.message.includes('Failed to fetch')
                ? query.error.message
                : 'We could not load the platform commission settings. Try again later.',
        retry: () => void query.refetch(),
        form,
        onSubmit,
        isSaving: mutation.isPending,
        saved,
        clearSaved: () => setSaved(false),
    };
}
