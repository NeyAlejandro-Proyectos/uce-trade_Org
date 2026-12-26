import { Chip } from '@mui/material';
import type { VentureStatus } from '../../model/venture';

const STATUS_STYLE: Record<VentureStatus, { label: string; bgcolor: string; color: string }> = {
    // WCAG 2.1 AA institutional palette (UT-6 §4): gold #EFB034 with navy #0D2149 text (8.2:1)
    PENDING: { label: 'Pending', bgcolor: '#EFB034', color: '#0D2149' },
    // Success green #1E7B34 with white text (5.3:1)
    APPROVED: { label: 'Approved', bgcolor: '#1E7B34', color: '#FFFFFF' },
    // Error red #B3261E with white text (6.5:1)
    REJECTED: { label: 'Rejected', bgcolor: '#B3261E', color: '#FFFFFF' },
};

type Props = {
    status: VentureStatus;
};

export default function VentureStatusBadge({ status }: Props) {
    const config = STATUS_STYLE[status] ?? STATUS_STYLE.PENDING;

    return (
        <Chip
            label={config.label}
            size="small"
            sx={{
                bgcolor: config.bgcolor,
                color: config.color,
                fontWeight: 700,
                borderRadius: 999,
            }}
        />
    );
}
