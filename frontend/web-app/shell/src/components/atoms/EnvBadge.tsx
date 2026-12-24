import { Chip } from '@mui/material';

export function EnvBadge() {
    const env = import.meta.env.VITE_APP_ENV?.trim().toLowerCase();

    if (env === 'qa') {
        return (
            <Chip
                label="QA"
                color="warning"
                size="small"
                sx={{ flexShrink: 0, fontWeight: 700, color: '#000' }}
            />
        );
    }

    if (env === 'prod' || env === 'production') {
        return (
            <Chip
                label="PROD"
                color="error"
                size="small"
                sx={{ flexShrink: 0, fontWeight: 700 }}
            />
        );
    }

    return null;
}