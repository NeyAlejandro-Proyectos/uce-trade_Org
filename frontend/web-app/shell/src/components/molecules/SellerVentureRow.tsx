import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import Button from '../atoms/Button';
import VentureStatusBadge from '../atoms/VentureStatusBadge';
import { formatUsd, type Venture } from '../../model/venture';

type Props = {
    venture: Venture;
    onEdit: (venture: Venture) => void;
    onDelete: (venture: Venture) => void;
};

// Seller venture row molecule (UT-6 §2, UT-99): shows status badge, pricing breakdown, and edit/delete actions.
export default function SellerVentureRow({ venture, onEdit, onDelete }: Props) {
    return (
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 4, borderColor: '#D9DEE7' }}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' } }}
            >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                        <Typography variant="h6" component="h2" sx={{ fontWeight: 800, color: 'primary.main' }}>
                            {venture.title}
                        </Typography>
                        <VentureStatusBadge status={venture.status} />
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
                            Price: {formatUsd(venture.price)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Net earnings: <strong>{formatUsd(venture.estimatedNetEarnings)}</strong> ({venture.appliedCommissionPct}% commission)
                        </Typography>
                    </Stack>
                </Box>

                <Stack direction="row" spacing={1.5} sx={{ alignSelf: { xs: 'stretch', sm: 'center' } }}>
                    <Button
                        variant="outlined"
                        fullWidth={false}
                        onClick={() => onEdit(venture)}
                        aria-label={`Edit ${venture.title}`}
                    >
                        Edit
                    </Button>
                    <Button
                        variant="outlined"
                        color="error"
                        fullWidth={false}
                        onClick={() => onDelete(venture)}
                        aria-label={`Delete ${venture.title}`}
                    >
                        Delete
                    </Button>
                </Stack>
            </Stack>
        </Paper>
    );
}
