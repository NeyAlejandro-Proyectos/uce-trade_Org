import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getPendingVentures, reviewPendingVenture } from '../api/adminModerationApi';
import {
    moderationReasonSchema,
    type ModerationDecision,
    type PendingVenture,
} from '../model/adminModeration';

const PENDING_VENTURES_KEY = ['admin', 'ventures', 'pending'] as const;

// Admin Pending Ventures ViewModel (UT-141, US-16, FR-06, FR-07, NFR-29).
export function usePendingVentures() {
    const queryClient = useQueryClient();
    const [selectedVenture, setSelectedVenture] = useState<PendingVenture | null>(null);
    const [selectedDecision, setSelectedDecision] = useState<ModerationDecision | null>(null);
    const [reason, setReason] = useState('');
    const [reasonError, setReasonError] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

    const query = useQuery({
        queryKey: PENDING_VENTURES_KEY,
        queryFn: getPendingVentures,
        retry: 1,
    });

    const mutation = useMutation({
        mutationFn: ({ id, decision, rejectReason }: { id: string; decision: ModerationDecision; rejectReason?: string }) =>
            reviewPendingVenture(id, decision, rejectReason),
        onSuccess: (_void, variables) => {
            queryClient.setQueryData<PendingVenture[]>(PENDING_VENTURES_KEY, (prev) =>
                (prev ?? []).filter((item) => item.id !== variables.id),
            );
            const title = selectedVenture?.title ?? 'Venture';
            setFeedbackMessage(
                variables.decision === 'APPROVED'
                    ? `"${title}" was approved and is now eligible for publication.`
                    : `"${title}" was rejected.`,
            );
            setSelectedVenture(null);
            setSelectedDecision(null);
            setReason('');
            setReasonError(null);
            setActionError(null);
        },
        onError: (error) => {
            void queryClient.invalidateQueries({ queryKey: PENDING_VENTURES_KEY });
            setActionError(
                error instanceof Error && error.message && !error.message.includes('Failed to fetch')
                    ? error.message
                    : 'Could not reach the server. Please try again later.',
            );
        },
    });

    const openDecisionDialog = (venture: PendingVenture, decision: ModerationDecision) => {
        setFeedbackMessage(null);
        setActionError(null);
        setReason('');
        setReasonError(null);
        setSelectedVenture(venture);
        setSelectedDecision(decision);
    };

    const closeDecisionDialog = () => {
        if (mutation.isPending) return;
        setSelectedVenture(null);
        setSelectedDecision(null);
        setReason('');
        setReasonError(null);
        setActionError(null);
    };

    const confirmDecision = () => {
        if (!selectedVenture || !selectedDecision) return;

        if (selectedDecision === 'REJECTED') {
            const parsed = moderationReasonSchema.safeParse({ reason });
            if (!parsed.success) {
                setReasonError(parsed.error.issues[0]?.message ?? 'Invalid rejection reason.');
                return;
            }
            setReasonError(null);
            mutation.mutate({
                id: selectedVenture.id,
                decision: selectedDecision,
                rejectReason: parsed.data.reason || undefined,
            });
            return;
        }

        mutation.mutate({ id: selectedVenture.id, decision: selectedDecision });
    };

    return {
        ventures: query.data ?? [],
        isLoading: query.isLoading,
        isError: query.isError,
        errorMessage:
            query.error instanceof Error && query.error.message && !query.error.message.includes('Failed to fetch')
                ? query.error.message
                : 'We could not load pending ventures. Please try again later.',
        isFetching: query.isFetching,
        retry: () => void query.refetch(),
        selectedVenture,
        selectedDecision,
        reason,
        setReason: (value: string) => {
            setReason(value);
            if (reasonError) setReasonError(null);
        },
        reasonError,
        actionError,
        isSubmitting: mutation.isPending,
        openApprove: (venture: PendingVenture) => openDecisionDialog(venture, 'APPROVED'),
        openReject: (venture: PendingVenture) => openDecisionDialog(venture, 'REJECTED'),
        closeDecisionDialog,
        confirmDecision,
        feedbackMessage,
        clearFeedback: () => setFeedbackMessage(null),
    };
}
