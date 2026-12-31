import { useState } from 'react';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import { Box, Card, CardActionArea, Rating, Typography } from '@mui/material';
import type { FeaturedVentureItem } from '../../model/catalog';

type Props = {
    venture: FeaturedVentureItem;
    onClick?: (venture: FeaturedVentureItem) => void;
};

// Venture card of the Home and Explorer pages. Colors and sizes follow the Figma design system.
export default function VentureCard({ venture, onClick }: Props) {
    const [imageError, setImageError] = useState(false);

    const content = (
        <>
            <Box
                sx={{
                    height: 160,
                    bgcolor: '#FFF9EE',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                {venture.thumbnailUrl && !imageError ? (
                    <Box
                        component="img"
                        src={venture.thumbnailUrl}
                        alt={venture.title}
                        onError={() => setImageError(true)}
                        sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                ) : (
                    <ImageOutlinedIcon aria-hidden="true" sx={{ fontSize: 24, color: '#5B6472' }} />
                )}
            </Box>

            <Box sx={{ p: 2 }}>
                <Typography sx={{ fontSize: 12, lineHeight: '16px', fontWeight: 600, color: '#5B6472' }}>
                    {venture.categoryName}
                </Typography>
                <Typography
                    component="h2"
                    sx={{ mt: 0.5, fontSize: 16, lineHeight: '24px', fontWeight: 600, color: '#1F2937' }}
                >
                    {venture.title}
                </Typography>
                <Box sx={{ mt: 0.5, minHeight: 20, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {venture.averageRating === null ? (
                        <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#5B6472' }}>No ratings yet</Typography>
                    ) : (
                        <>
                            <Rating
                                value={venture.averageRating}
                                precision={0.5}
                                readOnly
                                size="small"
                                sx={{ color: '#EFB034', '& .MuiRating-iconEmpty': { color: '#D9DEE7' } }}
                            />
                            <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#5B6472' }}>
                                {venture.averageRating.toFixed(1)}
                            </Typography>
                        </>
                    )}
                </Box>
                <Typography sx={{ mt: 0.5, fontSize: 18, lineHeight: '26px', fontWeight: 700, color: '#8A6100' }}>
                    ${venture.price.toFixed(2)}
                </Typography>
            </Box>
        </>
    );

    return (
        <Card variant="outlined" sx={{ height: '100%', borderColor: '#D9DEE7', borderRadius: '20px' }}>
            {onClick ? (
                <CardActionArea onClick={() => onClick(venture)} sx={{ height: '100%' }}>
                    {content}
                </CardActionArea>
            ) : (
                content
            )}
        </Card>
    );
}