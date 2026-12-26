import { Alert, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import Button from '../atoms/Button';
import type { Venture } from '../../model/venture';

type Props = {
    venture: Venture | null;
    isDeleting: boolean;
    errorMessage?: string | null;
    onCancel: () => void;
    onConfirm: () => void;
};

// Delete confirmation dialog organism (UT-99, US-05 AC3, NFR-05 soft delete).
export default function DeleteVentureDialog({
    venture,
    isDeleting,
    errorMessage,
    onCancel,
    onConfirm,
}: Props) {
    return (
        <Dialog
            open={Boolean(venture)}
            onClose={isDeleting ? undefined : onCancel}
            aria-labelledby="delete-venture-dialog-title"
            aria-describedby="delete-venture-dialog-description"
            maxWidth="xs"
            fullWidth
        >
            <DialogTitle id="delete-venture-dialog-title" sx={{ fontWeight: 800, color: 'primary.main' }}>
                Delete venture?
            </DialogTitle>
            <DialogContent>
                <DialogContentText id="delete-venture-dialog-description">
                    Are you sure you want to delete <strong>{venture?.title}</strong>? It will be removed from your
                    active listings.
                </DialogContentText>
                {errorMessage && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {errorMessage}
                    </Alert>
                )}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
                <Button variant="outlined" fullWidth={false} onClick={onCancel} disabled={isDeleting}>
                    Cancel
                </Button>
                <Button color="error" fullWidth={false} onClick={onConfirm} disabled={isDeleting}>
                    {isDeleting ? 'Deleting...' : 'Delete venture'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
