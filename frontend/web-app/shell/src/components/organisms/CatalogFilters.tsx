import { useState } from 'react';
import {
    Box,
    Button as MuiButton,
    Chip,
    Divider,
    Paper,
    Rating,
    Skeleton,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import type { CategoryItem } from '../../model/catalog';

const COMING_SOON_TEXT = 'Coming soon (backend support pending)';
const CATEGORY_SKELETON_KEYS = ['cat-sk-1', 'cat-sk-2', 'cat-sk-3', 'cat-sk-4', 'cat-sk-5'] as const;

type Props = {
    categories: CategoryItem[];
    categoriesLoading?: boolean;
    selectedCategoryId: string;
    onApplyFilters: (categoryId: string) => void;
    onClearFilters?: () => void;
};

// Sidebar filter panel matching Figma "Web / Catalog (Explore ventures)" (UT-29, US-08).
export default function CatalogFilters({
    categories,
    categoriesLoading = false,
    selectedCategoryId,
    onApplyFilters,
    onClearFilters,
}: Props) {
    const [draftCategoryId, setDraftCategoryId] = useState(selectedCategoryId);

    const handleToggleCategory = (id: string) => {
        setDraftCategoryId((prev) => (prev === id ? '' : id));
    };

    const handleApply = () => {
        onApplyFilters(draftCategoryId);
    };

    const handleClear = () => {
        setDraftCategoryId('');
        if (onClearFilters) {
            onClearFilters();
        } else {
            onApplyFilters('');
        }
    };

    return (
        <Paper
            elevation={0}
            component="aside"
            aria-label="Catalog filters"
            sx={{
                bgcolor: '#fdf7ea',
                border: '1px solid',
                borderColor: '#f0e4c8',
                borderRadius: 1,
                p: 3,
                position: { md: 'sticky' },
                top: { md: 24 },
            }}
        >
            <Typography
                variant="h6"
                component="h2"
                sx={{ fontWeight: 800, color: 'primary.main', mb: 2.5 }}
            >
                Filters
            </Typography>

            {/* Category filter chips */}
            <Box sx={{ mb: 3 }}>
                <Typography
                    variant="subtitle2"
                    component="h3"
                    sx={{ fontWeight: 800, color: 'primary.main', mb: 1.5 }}
                >
                    Category
                </Typography>

                {categoriesLoading ? (
                    <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                        {CATEGORY_SKELETON_KEYS.map((key) => (
                            <Skeleton
                                key={key}
                                variant="rounded"
                                width={88}
                                height={32}
                                sx={{ borderRadius: 999 }}
                            />
                        ))}
                    </Stack>
                ) : (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        <Chip
                            label="All"
                            clickable
                            onClick={() => setDraftCategoryId('')}
                            color={draftCategoryId === '' ? 'primary' : 'default'}
                            variant={draftCategoryId === '' ? 'filled' : 'outlined'}
                            sx={{
                                fontWeight: 700,
                                borderColor: draftCategoryId === '' ? 'primary.main' : '#e0d2b0',
                                bgcolor: draftCategoryId === '' ? 'primary.main' : 'common.white',
                                color: draftCategoryId === '' ? 'common.white' : 'primary.main',
                                '&:hover': {
                                    bgcolor: draftCategoryId === '' ? 'primary.dark' : '#f5ecd7',
                                },
                            }}
                        />
                        {categories.map((category) => {
                            const selected = draftCategoryId === category.id;
                            return (
                                <Chip
                                    key={category.id}
                                    label={category.name}
                                    clickable
                                    onClick={() => handleToggleCategory(category.id)}
                                    color={selected ? 'primary' : 'default'}
                                    variant={selected ? 'filled' : 'outlined'}
                                    sx={{
                                        fontWeight: 700,
                                        borderColor: selected ? 'primary.main' : '#e0d2b0',
                                        bgcolor: selected ? 'primary.main' : 'common.white',
                                        color: selected ? 'common.white' : 'primary.main',
                                        '&:hover': {
                                            bgcolor: selected ? 'primary.dark' : '#f5ecd7',
                                        },
                                    }}
                                />
                            );
                        })}
                    </Box>
                )}
            </Box>

            <Divider sx={{ borderColor: '#f0e4c8', my: 2.5 }} />

            {/* Price range (visual placeholder, disabled until backend supports it) */}
            <Tooltip title={COMING_SOON_TEXT} placement="top" arrow>
                <Box sx={{ mb: 3, opacity: 0.72 }}>
                    <Typography
                        variant="subtitle2"
                        component="h3"
                        sx={{ fontWeight: 800, color: 'primary.main', mb: 1 }}
                    >
                        Price range
                    </Typography>
                    <Stack direction="row" spacing={1.5}>
                        <TextField
                            size="small"
                            label="Min $"
                            placeholder="0"
                            disabled
                            fullWidth
                            sx={{ bgcolor: 'common.white', borderRadius: 1 }}
                        />
                        <TextField
                            size="small"
                            label="Max $"
                            placeholder="200"
                            disabled
                            fullWidth
                            sx={{ bgcolor: 'common.white', borderRadius: 1 }}
                        />
                    </Stack>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                        {COMING_SOON_TEXT}
                    </Typography>
                </Box>
            </Tooltip>

            {/* Minimum rating (visual placeholder, disabled until backend supports it) */}
            <Tooltip title={COMING_SOON_TEXT} placement="top" arrow>
                <Box sx={{ mb: 3, opacity: 0.72 }}>
                    <Typography
                        variant="subtitle2"
                        component="h3"
                        sx={{ fontWeight: 800, color: 'primary.main', mb: 1 }}
                    >
                        Minimum rating
                    </Typography>
                    <Rating
                        name="minimum-rating-filter"
                        value={0}
                        disabled
                        sx={{
                            color: '#efb034',
                            '& .MuiRating-iconEmpty': { color: '#dfd1af' },
                        }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        {COMING_SOON_TEXT}
                    </Typography>
                </Box>
            </Tooltip>

            <Stack spacing={1}>
                <MuiButton
                    fullWidth
                    variant="contained"
                    color="primary"
                    onClick={handleApply}
                >
                    Apply filters
                </MuiButton>
                {(draftCategoryId !== '' || selectedCategoryId !== '') && (
                    <MuiButton
                        fullWidth
                        variant="text"
                        color="primary"
                        onClick={handleClear}
                        sx={{ py: 0.75 }}
                    >
                        Clear filters
                    </MuiButton>
                )}
            </Stack>
        </Paper>
    );
}
