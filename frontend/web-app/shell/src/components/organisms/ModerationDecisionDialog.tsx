import { Alert, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import Button from '../atoms/Button';
import TextInput from '../atoms/TextInput';
import type { ModerationDecision, PendingVenture } from '../../model/adminModeration';

type Props = {
    venture: PendingVenture | null;
    decision: ModerationDecision | null;
    reason: string;
    onReasonChange: (value: string) => void;
    reasonError?: string | null;
    actionError?: string | null;
    isSubmitting: boolean;
    onCancel: () => void;
    onConfirm: () => void;
};

// Confirmation dialog for approving or rejecting a pending venture (UT-141, FR-06, FR-07).
export default function ModerationDecisionDialog({
    venture,
    decision,
    reason,
    onReasonChange,
    reasonError,
    actionError,
    isSubmitting,
    onCancel,
    onConfirm,
}: Props) {
    const isReject = decision === 'REJECTED';

    return (
        <Dialog
            open={Boolean(venture && decision)}
            onClose={isSubmitting ? undefined : onCancel}
            aria-labelledby="moderation-dialog-title"
            aria-describedby="moderation-dialog-description"
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle id="moderation-dialog-title" sx={{ fontWeight: 800, color: 'primary.main' }}>
                {isReject ? 'Reject pending venture?' : 'Approve pending venture?'}
            </DialogTitle>
            <DialogContent>
                <DialogContentText id="moderation-dialog-description">
                    {isReject ? (
                        <>
                            You are about to reject <strong>{venture?.title}</strong>. It will not be published in the
                            marketplace catalog.
                        </>
                    ) : (
                        <>
                            You are about to approve <strong>{venture?.title}</strong> so it becomes visible to clients
                            on UCE Trade.
                        </>
                    )}
                </DialogContentText>

                {isReject && (
                    <TextInput
                        id="rejection-reason"
                        name="reason"
                        label="Rejection reason (optional)"
                        multiline
                        rows={3}
                        value={reason}
                        onChange={(e) => onReasonChange(e.target.value)}
                        placeholder="Provide feedback for the student (e.g., incomplete service description)."
                        error={Boolean(reasonError)}
                        helperText={reasonError ?? 'Optional · up to 500 characters'}
                        disabled={isSubmitting}
                    />
                )}

                {actionError && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {actionError}
                    </Alert>
                )}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
                <Button variant="outlined" fullWidth={false} onClick={onCancel} disabled={isSubmitting}>
                    Cancel
                </Button>
                <Button
                    color={isReject ? 'error' : 'primary'}
                    fullWidth={false}
                    onClick={onConfirm}
                    disabled={isSubmitting}
                    sx={isReject ? undefined : { bgcolor: '#1E7B34', '&:hover': { bgcolor: '#176229' } }}
                >
                    {isSubmitting
                        ? 'Saving...'
                        : isReject
                          ? 'Confirm rejection'
                          : 'Confirm approval'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
