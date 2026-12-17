import { Box, Divider, Paper, Stack, Typography } from '@mui/material';
import { formatUsd, type CommissionPreviewResult } from '../../model/venture';

type Props = {
    preview: CommissionPreviewResult;
    isFallbackRate?: boolean;
};

// Transparent live commission & net earnings preview molecule (FR-37, US-05 AC2).
export default function CommissionPreview({ preview, isFallbackRate = false }: Props) {
    return (
        <Paper
            variant="outlined"
            aria-label="Commission and net earnings preview"
            sx={{
                p: 2.5,
                borderRadius: 3,
                bgcolor: '#FFF9EE',
                borderColor: '#D9DEE7',
            }}
        >
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                Earnings preview
            </Typography>
            <Typography variant="caption" color="text.secondary">
                Calculated automatically before publishing your venture
            </Typography>

            <Stack spacing={1.25} sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                        Service price
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#8A6100' }}>
                        {formatUsd(preview.price)}
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                        Platform commission ({preview.commissionPct}%)
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#B3261E' }}>
                        -{formatUsd(preview.commissionAmount)}
                    </Typography>
                </Box>

                <Divider sx={{ borderColor: '#D9DEE7' }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                        Estimated net earnings
                    </Typography>
                    <Typography variant="h6" component="span" sx={{ fontWeight: 800, color: '#1E7B34' }}>
                        {formatUsd(preview.netEarnings)}
                    </Typography>
                </Box>
            </Stack>

            {isFallbackRate && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
                    Using standard {preview.commissionPct}% commission rate while server rate is unavailable.
                </Typography>
            )}
        </Paper>
    );
}
