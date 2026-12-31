import { Paper, Stack, Typography } from '@mui/material';
import PendingVentureCard from '../molecules/PendingVentureCard';
import type { PendingVenture } from '../../model/adminModeration';

type Props = {
    ventures: PendingVenture[];
    onApprove: (venture: PendingVenture) => void;
    onReject: (venture: PendingVenture) => void;
};

// Admin pending ventures queue organism with empty state (UT-141, UT-142).
export default function PendingVenturesQueue({ ventures, onApprove, onReject }: Props) {
    if (ventures.length === 0) {
        return (
            <Paper
                variant="outlined"
                sx={{
                    p: 5,
                    borderRadius: 4,
                    textAlign: 'center',
                    bgcolor: '#FFF9EE',
                    borderColor: '#D9DEE7',
                }}
            >
                <Typography variant="h6" component="h2" sx={{ fontWeight: 800, color: 'primary.main' }}>
                    No pending ventures to review
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxWidth: 460, mx: 'auto' }}>
                    All submitted student ventures have been reviewed. New submissions will appear here automatically.
                </Typography>
            </Paper>
        );
    }

    return (
        <Stack spacing={2}>
            {ventures.map((venture) => (
                <PendingVentureCard
                    key={venture.id}
                    venture={venture}
                    onApprove={onApprove}
                    onReject={onReject}
                />
            ))}
        </Stack>
    );
}
