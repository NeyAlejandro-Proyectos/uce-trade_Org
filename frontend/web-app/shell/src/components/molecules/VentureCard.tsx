import { useState } from 'react';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import {
    Box,
    Card,
    CardActionArea,
    CardContent,
    Chip,
    Rating,
    Stack,
    Typography,
} from '@mui/material';
import type { FeaturedVentureItem } from '../../model/catalog';

function formatPrice(price: number): string {
    const safePrice = Number.isFinite(Number(price)) ? Number(price) : 0;
    return `$${safePrice.toFixed(2)}`;
}

type Props = {
    venture: FeaturedVentureItem;
    onClick?: (venture: FeaturedVentureItem) => void;
};

// Reusable venture card molecule for Home featured grid (UT-27) and catalog search results (UT-29).
export default function VentureCard({ venture, onClick }: Props) {
    const [failedThumbnailUrl, setFailedThumbnailUrl] = useState<string | null>(null);
    const showThumbnail =
        Boolean(venture.thumbnailUrl) && failedThumbnailUrl !== venture.thumbnailUrl;
    const hasRating =
        venture.averageRating !== null &&
        venture.averageRating !== undefined &&
        Number.isFinite(Number(venture.averageRating));

    const content = (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Box
                sx={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '16 / 10',
                    bgcolor: '#fdf7ea',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    borderBottom: '1px solid',
                    borderColor: '#f0e4c8',
                }}
            >
                {showThumbnail ? (
                    <Box
                        component="img"
                        src={venture.thumbnailUrl ?? undefined}
                        alt={venture.title}
                        onError={() => setFailedThumbnailUrl(venture.thumbnailUrl)}
                        sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                ) : (
                    <ImageOutlinedIcon
                        aria-hidden="true"
                        sx={{ fontSize: 44, color: 'secondary.main', opacity: 0.7 }}
                    />
                )}
            </Box>

            <CardContent
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    flexGrow: 1,
                    p: 2,
                    '&:last-child': { pb: 2 },
                }}
            >
                <Chip
                    label={venture.categoryName}
                    size="small"
                    sx={{
                        alignSelf: 'flex-start',
                        mb: 1,
                        bgcolor: '#fdf7ea',
                        color: 'primary.main',
                        fontWeight: 700,
                        fontSize: '0.72rem',
                        borderRadius: 999,
                    }}
                />

                <Typography
                    variant="subtitle1"
                    component="h3"
                    sx={{
                        fontWeight: 800,
                        color: 'primary.main',
                        lineHeight: 1.3,
                        mb: 1.5,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                    }}
                >
                    {venture.title}
                </Typography>

                <Box sx={{ mt: 'auto' }}>
                    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', mb: 1.25 }}>
                        {hasRating ? (
                            <>
                                <Rating
                                    name={`rating-${venture.id}`}
                                    value={Number(venture.averageRating)}
                                    precision={0.5}
                                    readOnly
                                    size="small"
                                    sx={{
                                        color: '#efb034',
                                        '& .MuiRating-iconEmpty': { color: '#e6d8b5' },
                                    }}
                                />
                                <Typography
                                    variant="body2"
                                    sx={{ fontWeight: 700, color: 'primary.main' }}
                                >
                                    {Number(venture.averageRating).toFixed(1)}
                                </Typography>
                            </>
                        ) : (
                            <Typography variant="body2" color="text.secondary">
                                No ratings yet
                            </Typography>
                        )}
                    </Stack>

                    <Typography
                        variant="h6"
                        component="p"
                        sx={{ fontWeight: 800, color: 'primary.main', fontSize: '1.1rem' }}
                    >
                        {formatPrice(venture.price)}
                    </Typography>
                </Box>
            </CardContent>
        </Box>
    );

    return (
        <Card
            elevation={0}
            sx={{
                height: '100%',
                border: '1px solid',
                borderColor: '#e2e8f0',
                borderRadius: 1,
                overflow: 'hidden',
                bgcolor: 'common.white',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
                '&:hover': {
                    transform: 'translateY(-2px)',
                    borderColor: 'secondary.main',
                    boxShadow: '0 10px 24px rgba(13, 33, 73, 0.08)',
                },
            }}
        >
            {onClick ? (
                <CardActionArea
                    onClick={() => onClick(venture)}
                    sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
                >
                    {content}
                </CardActionArea>
            ) : (
                content
            )}
        </Card>
    );
}
