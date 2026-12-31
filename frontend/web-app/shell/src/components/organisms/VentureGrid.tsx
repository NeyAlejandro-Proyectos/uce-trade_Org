import { Box } from '@mui/material';
import type { FeaturedVentureItem } from '../../model/catalog';
import VentureCard from '../molecules/VentureCard';

type Props = {
    ventures: FeaturedVentureItem[];
};

// Responsive grid of venture cards: 1 column on phones and up to 4 on desktop (US-07).
export default function VentureGrid({ ventures }: Props) {
    return (
        <Box
            sx={{
                display: 'grid',
                gap: 3,
                gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                    md: 'repeat(3, minmax(0, 1fr))',
                    lg: 'repeat(4, minmax(0, 1fr))',
                },
            }}
        >
            {ventures.map((venture) => (
                <VentureCard key={venture.id} venture={venture} />
            ))}
        </Box>
    );
}