import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import Button from '../atoms/Button';
import { formatVenturePrice, type PendingVenture } from '../../model/adminModeration';

type Props = {
    venture: PendingVenture;
    onApprove: (venture: PendingVenture) => void;
    onReject: (venture: PendingVenture) => void;
};

// Pending venture card molecule for the admin moderation queue (UT-141, UT-142, US-16).
export default function PendingVentureCard({ venture, onApprove, onReject }: Props) {
    return (
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 4, borderColor: '#D9DEE7' }}>
            <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2.5}
                sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' } }}
            >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                        <Typography variant="h6" component="h2" sx={{ fontWeight: 800, color: 'primary.main' }}>
                            {venture.title}
                        </Typography>
                        <Chip
                            label="Pending"
                            size="small"
                            sx={{ bgcolor: '#EFB034', color: '#0D2149', fontWeight: 700, borderRadius: 999 }}
                        />
                        <Chip
                            label={venture.category}
                            size="small"
                            sx={{ bgcolor: '#FFF9EE', color: 'primary.main', fontWeight: 600 }}
                        />
                    </Stack>

                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {venture.description}
                    </Typography>

                    <Stack direction="row" spacing={2} sx={{ mt: 1.5, flexWrap: 'wrap' }}>
                        <Typography variant="body2" sx={{ fontWeight: 800, color: '#8A6100' }}>
                            Price: {formatVenturePrice(venture.price)}
                        </Typography>
                        {(venture.studentName || venture.studentEmail) && (
                            <Typography variant="body2" color="text.secondary">
                                Submitted by:{' '}
                                <strong>{venture.studentName ?? venture.studentEmail}</strong>
                            </Typography>
                        )}
                    </Stack>
                </Box>

                <Stack direction="row" spacing={1.5} sx={{ alignSelf: { xs: 'stretch', md: 'center' } }}>
                    <Button
                        fullWidth={false}
                        onClick={() => onApprove(venture)}
                        aria-label={`Approve ${venture.title}`}
                        sx={{ bgcolor: '#1E7B34', '&:hover': { bgcolor: '#176229' } }}
                    >
                        Approve
                    </Button>
                    <Button
                        variant="outlined"
                        color="error"
                        fullWidth={false}
                        onClick={() => onReject(venture)}
                        aria-label={`Reject ${venture.title}`}
                    >
                        Reject
                    </Button>
                </Stack>
            </Stack>
        </Paper>
    );
}
