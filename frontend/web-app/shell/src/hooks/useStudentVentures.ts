import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    calculateCommissionPreview,
    DEFAULT_COMMISSION_PCT,
    FALLBACK_VENTURE_CATEGORIES,
    parsePriceInput,
    ventureSchema,
    type Venture,
    type VentureFormValues,
} from '../model/venture';
import {
    createVenture,
    deleteVenture,
    ForbiddenError,
    getCommissionPercentage,
    getMyVentures,
    getVentureCategories,
    NotFoundError,
    updateVenture,
} from '../api/ventureApi';
import { ValidationError } from '../api/authApi';
import { useSessionStore } from './useSessionStore';

const VENTURES_QUERY_KEY = ['ventures', 'me'] as const;
const COMMISSION_QUERY_KEY = ['config', 'commission'] as const;
const CATEGORIES_QUERY_KEY = ['categories'] as const;

function cacheKeyForUser(userId?: string): string {
    return `uce-trade:ventures-cache:${userId ?? 'anonymous'}`;
}

function readCachedSnapshot(userId?: string): Venture[] | undefined {
    try {
        const raw = sessionStorage.getItem(cacheKeyForUser(userId));
        if (!raw) return undefined;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? (parsed as Venture[]) : undefined;
    } catch {
        return undefined;
    }
}

function writeCachedSnapshot(userId: string | undefined, ventures: Venture[]): void {
    try {
        sessionStorage.setItem(cacheKeyForUser(userId), JSON.stringify(ventures));
    } catch {
        // Ignore storage quota errors
    }
}

const emptyFormValues = (defaultCategory = ''): VentureFormValues => ({
    title: '',
    category: defaultCategory,
    price: '',
    description: '',
});

const ventureToFormValues = (venture: Venture): VentureFormValues => ({
    title: venture.title,
    category: venture.category,
    price: venture.price.toFixed(2),
    description: venture.description,
});

// Student Ventures ViewModel (UT-99, US-05, FR-37, NFR-29):
// Manages server state via TanStack Query with resilient API-down fallback,
// React Hook Form + Zod validation, live commission preview, and delete confirmation state.
export function useStudentVentures() {
    const queryClient = useQueryClient();
    const user = useSessionStore((state) => state.user);
    const [mode, setMode] = useState<'list' | 'create' | 'edit'>('list');
    const [editingVenture, setEditingVenture] = useState<Venture | null>(null);
    const [ventureToDelete, setVentureToDelete] = useState<Venture | null>(null);
    const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);

    const cachedSnapshot = useMemo(() => readCachedSnapshot(user?.id), [user?.id]);

    const venturesQuery = useQuery({
        queryKey: [...VENTURES_QUERY_KEY, user?.id ?? 'anonymous'],
        queryFn: getMyVentures,
        placeholderData: (previousData) => previousData ?? cachedSnapshot,
        retry: 1,
    });

    useEffect(() => {
        if (venturesQuery.data && !venturesQuery.isPlaceholderData) {
            writeCachedSnapshot(user?.id, venturesQuery.data);
        }
    }, [user?.id, venturesQuery.data, venturesQuery.isPlaceholderData]);

    const commissionQuery = useQuery({
        queryKey: COMMISSION_QUERY_KEY,
        queryFn: getCommissionPercentage,
        retry: 1,
    });

    const categoriesQuery = useQuery({
        queryKey: CATEGORIES_QUERY_KEY,
        queryFn: getVentureCategories,
        staleTime: 5 * 60 * 1000,
    });

    const categories = categoriesQuery.data ?? FALLBACK_VENTURE_CATEGORIES;
    const commissionPct = commissionQuery.data ?? DEFAULT_COMMISSION_PCT;

    const form = useForm<VentureFormValues>({
        resolver: zodResolver(ventureSchema),
        defaultValues: emptyFormValues(categories[0]?.name ?? 'Design'),
    });

    const watchedPrice = form.watch('price');
    const commissionPreview = useMemo(
        () => calculateCommissionPreview(parsePriceInput(watchedPrice), commissionPct),
        [watchedPrice, commissionPct],
    );

    const applyFormApiError = (error: unknown) => {
        if (error instanceof ValidationError) {
            const entries = Object.entries(error.fieldErrors);
            if (entries.length === 0) {
                form.setError('root', { message: error.message });
                return;
            }
            entries.forEach(([field, message]) => {
                if (field === 'categoryId') {
                    form.setError('category', { message });
                } else if (field in emptyFormValues()) {
                    form.setError(field as keyof VentureFormValues, { message });
                } else {
                    form.setError('root', { message });
                }
            });
            return;
        }
        if (error instanceof ForbiddenError || error instanceof NotFoundError) {
            form.setError('root', { message: error.message });
            return;
        }
        form.setError('root', {
            message:
                error instanceof Error && error.message && !error.message.includes('Failed to fetch')
                    ? error.message
                    : 'Could not reach the server. Please verify your connection and try again.',
        });
    };

    const queryKey = [...VENTURES_QUERY_KEY, user?.id ?? 'anonymous'] as const;

    const createMutation = useMutation({
        mutationFn: (values: VentureFormValues) => createVenture(values, categories, commissionPct),
        onSuccess: (created) => {
            const next = [created, ...(venturesQuery.data ?? [])];
            queryClient.setQueryData(queryKey, next);
            writeCachedSnapshot(user?.id, next);
            setMode('list');
            setEditingVenture(null);
            setFeedbackMessage('Venture created with Pending status for administrator review.');
        },
        onError: applyFormApiError,
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, values }: { id: string; values: VentureFormValues }) =>
            updateVenture(id, values, categories, commissionPct),
        onSuccess: (updated) => {
            const next = (venturesQuery.data ?? []).map((item) => (item.id === updated.id ? updated : item));
            queryClient.setQueryData(queryKey, next);
            writeCachedSnapshot(user?.id, next);
            setMode('list');
            setEditingVenture(null);
            setFeedbackMessage('Venture updated successfully.');
        },
        onError: applyFormApiError,
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteVenture(id),
        onSuccess: (_void, deletedId) => {
            const next = (venturesQuery.data ?? []).filter((item) => item.id !== deletedId);
            queryClient.setQueryData(queryKey, next);
            writeCachedSnapshot(user?.id, next);
            setVentureToDelete(null);
            setActionError(null);
            setFeedbackMessage('Venture deleted.');
        },
        onError: (error) => {
            setActionError(
                error instanceof ForbiddenError || error instanceof NotFoundError
                    ? error.message
                    : 'Could not delete the venture because the server is unavailable. Try again later.',
            );
        },
    });

    const openCreate = () => {
        setFeedbackMessage(null);
        setActionError(null);
        setEditingVenture(null);
        form.reset(emptyFormValues(categories[0]?.name ?? 'Design'));
        setMode('create');
    };

    const openEdit = (venture: Venture) => {
        setFeedbackMessage(null);
        setActionError(null);
        setEditingVenture(venture);
        form.reset(ventureToFormValues(venture));
        setMode('edit');
    };

    const closeForm = () => {
        setEditingVenture(null);
        form.clearErrors();
        setMode('list');
    };

    const requestDelete = (venture: Venture) => {
        setFeedbackMessage(null);
        setActionError(null);
        setVentureToDelete(venture);
    };

    const cancelDelete = () => {
        if (deleteMutation.isPending) return;
        setActionError(null);
        setVentureToDelete(null);
    };

    const confirmDelete = () => {
        if (!ventureToDelete) return;
        deleteMutation.mutate(ventureToDelete.id);
    };

    const onSubmit = form.handleSubmit((values) => {
        setFeedbackMessage(null);
        if (mode === 'edit' && editingVenture) {
            updateMutation.mutate({ id: editingVenture.id, values });
            return;
        }
        createMutation.mutate(values);
    });

    const hasVenturesData = venturesQuery.data !== undefined;
    const isShowingCachedOnError = venturesQuery.isError && hasVenturesData;
    const isApiDownWithoutCache = venturesQuery.isError && !hasVenturesData;

    return {
        ventures: venturesQuery.data ?? [],
        isLoading: venturesQuery.isLoading && !hasVenturesData,
        isFetching: venturesQuery.isFetching,
        isApiDownWithoutCache,
        isShowingCachedOnError,
        retryLoad: () => {
            void venturesQuery.refetch();
            void commissionQuery.refetch();
        },
        categories,
        commissionPct,
        isUsingFallbackCommission: commissionQuery.isError,
        commissionPreview,
        mode,
        editingVenture,
        form,
        onSubmit,
        isSaving: createMutation.isPending || updateMutation.isPending,
        openCreate,
        openEdit,
        closeForm,
        ventureToDelete,
        requestDelete,
        cancelDelete,
        confirmDelete,
        isDeleting: deleteMutation.isPending,
        feedbackMessage,
        clearFeedback: () => setFeedbackMessage(null),
        actionError,
    };
}
