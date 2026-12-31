import { useState } from 'react';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import { Box, Card, CardActionArea, Typography } from '@mui/material';
import type { CategoryItem } from '../../model/catalog';

const ICON_SX = { fontSize: 28, color: 'primary.main' } as const;

function renderCategoryIcon(slug: string) {
    switch (slug.trim().toLowerCase()) {
        case 'design':
            return <PaletteOutlinedIcon sx={ICON_SX} />;
        case 'software-tech':
        case 'software':
        case 'tech':
            return <CodeRoundedIcon sx={ICON_SX} />;
        case 'academic-tutoring':
        case 'tutoring':
            return <MenuBookRoundedIcon sx={ICON_SX} />;
        case 'photography-video':
        case 'photography':
        case 'video':
            return <PhotoCameraOutlinedIcon sx={ICON_SX} />;
        case 'marketing-writing':
        case 'marketing':
        case 'writing':
            return <CampaignOutlinedIcon sx={ICON_SX} />;
        case 'food':
        case 'food-drinks':
            return <RestaurantOutlinedIcon sx={ICON_SX} />;
        case 'crafts':
        case 'handmade':
            return <AutoAwesomeOutlinedIcon sx={ICON_SX} />;
        case 'other-services':
        case 'services':
            return <BuildOutlinedIcon sx={ICON_SX} />;
        default:
            return <CategoryOutlinedIcon sx={ICON_SX} />;
    }
}

type Props = {
    category: CategoryItem;
    onClick?: (category: CategoryItem) => void;
};

export default function CategoryCard({ category, onClick }: Props) {
    const [failedIconUrl, setFailedIconUrl] = useState<string | null>(null);
    const showImage = Boolean(category.iconUrl) && failedIconUrl !== category.iconUrl;

    const content = (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                gap: 1.5,
                px: 2,
                py: 3,
                height: '100%',
            }}
        >
            <Box
                sx={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    bgcolor: 'common.white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'primary.main',
                    boxShadow: '0 2px 8px rgba(13, 33, 73, 0.08)',
                }}
            >
                {showImage ? (
                    <Box
                        component="img"
                        src={category.iconUrl ?? undefined}
                        alt={category.name}
                        onError={() => setFailedIconUrl(category.iconUrl)}
                        sx={{ width: 28, height: 28, objectFit: 'contain' }}
                    />
                ) : (
                    renderCategoryIcon(category.slug)
                )}
            </Box>
            <Typography
                variant="subtitle2"
                component="h3"
                sx={{ fontWeight: 700, color: 'primary.main', lineHeight: 1.3 }}
            >
                {category.name}
            </Typography>
        </Box>
    );

    return (
        <Card
            elevation={0}
            sx={{
                height: '100%',
                bgcolor: '#fdf7ea',
                border: '1px solid',
                borderColor: '#f0e4c8',
                borderRadius: 1,
                transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
                '&:hover': {
                    transform: 'translateY(-2px)',
                    borderColor: 'secondary.main',
                    boxShadow: '0 8px 20px rgba(13, 33, 73, 0.08)',
                },
            }}
        >
            {onClick ? (
                <CardActionArea onClick={() => onClick(category)} sx={{ height: '100%' }}>
                    {content}
                </CardActionArea>
            ) : (
                content
            )}
        </Card>
    );
}
