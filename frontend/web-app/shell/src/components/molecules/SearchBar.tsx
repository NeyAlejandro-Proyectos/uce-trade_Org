import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import {
    Box,
    Button as MuiButton,
    Chip,
    CircularProgress,
    Divider,
    InputAdornment,
    List,
    ListItemButton,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useSearchSuggest } from '../../hooks/useSearchSuggest';
import type { SearchSuggestionItem } from '../../model/catalog';

function formatPrice(price: number): string {
    const safePrice = Number.isFinite(Number(price)) ? Number(price) : 0;
    return `$${safePrice.toFixed(2)}`;
}

type Props = {
    value: string;
    onChange: (value: string) => void;
    onSearch: (query: string) => void;
    onSelectSuggestion?: (suggestion: SearchSuggestionItem) => void;
    placeholder?: string;
    buttonLabel?: string;
    maxWidth?: number | string;
};

// Reusable predictive search bar molecule with debounce, AbortController, and cache (UT-29, US-08).
export default function SearchBar({
    value,
    onChange,
    onSearch,
    onSelectSuggestion,
    placeholder = 'Search tutoring, design, food, software...',
    buttonLabel = 'Search',
    maxWidth = 600,
}: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    const listboxId = useId();
    const optionId = (index: number) => `${listboxId}-option-${index}`;

    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    const trimmed = value.trim();
    const shouldFetch = open && trimmed.length >= 2;
    const { suggestions, loading, failed } = useSearchSuggest(value, shouldFetch);
    // Close dropdown silently when suggestions request fails (network, 5xx, or 429).
    const isOpen = shouldFetch && !failed;
    const activeDescendantId =
        isOpen && !loading && activeIndex >= 0 && activeIndex < suggestions.length
            ? optionId(activeIndex)
            : undefined;

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpen(false);
                setActiveIndex(-1);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setOpen(false);
        setActiveIndex(-1);
        onSearch(trimmed);
    };

    const handleSelect = (suggestion: SearchSuggestionItem) => {
        onChange(suggestion.title);
        setOpen(false);
        setActiveIndex(-1);
        if (onSelectSuggestion) {
            onSelectSuggestion(suggestion);
        } else {
            onSearch(suggestion.title);
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Escape') {
            setOpen(false);
            setActiveIndex(-1);
            return;
        }

        if (!isOpen || suggestions.length === 0) {
            return;
        }

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex((prev) => (prev + 1) % suggestions.length);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
        } else if (event.key === 'Enter' && activeIndex >= 0 && activeIndex < suggestions.length) {
            event.preventDefault();
            handleSelect(suggestions[activeIndex]);
        }
    };

    return (
        <Box
            ref={containerRef}
            sx={{ position: 'relative', width: '100%', maxWidth }}
        >
            <Box component="form" role="search" onSubmit={handleSubmit}>
                <Paper
                    elevation={0}
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: 999,
                        border: '1px solid',
                        borderColor: isOpen ? 'secondary.main' : '#e6d8b5',
                        bgcolor: 'common.white',
                        px: 1,
                        py: 0.5,
                        boxShadow: '0 6px 20px rgba(13, 33, 73, 0.06)',
                        transition: 'border-color 0.15s ease',
                    }}
                >
                    <TextField
                        fullWidth
                        variant="standard"
                        value={value}
                        onFocus={() => {
                            if (trimmed.length >= 2) {
                                setOpen(true);
                            }
                        }}
                        onChange={(e) => {
                            const next = e.target.value;
                            onChange(next);
                            setActiveIndex(-1);
                            setOpen(next.trim().length >= 2);
                        }}
                        onKeyDown={handleKeyDown}
                        placeholder={placeholder}
                        slotProps={{
                            input: {
                                disableUnderline: true,
                                startAdornment: (
                                    <InputAdornment position="start" sx={{ pl: 1.5 }}>
                                        <SearchRoundedIcon sx={{ color: 'primary.main' }} />
                                    </InputAdornment>
                                ),
                                inputProps: {
                                    'aria-label': 'Search student ventures',
                                    'aria-expanded': isOpen,
                                    'aria-controls': listboxId,
                                    'aria-autocomplete': 'list',
                                    'aria-activedescendant': activeDescendantId,
                                    role: 'combobox',
                                    autoComplete: 'off',
                                },
                            },
                        }}
                        sx={{ px: 1, py: 0.5 }}
                    />
                    <MuiButton
                        type="submit"
                        variant="contained"
                        color="primary"
                        sx={{
                            borderRadius: 999,
                            px: 3,
                            py: 1,
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                        }}
                    >
                        {buttonLabel}
                    </MuiButton>
                </Paper>
            </Box>

            {isOpen && (
                <Paper
                    id={listboxId}
                    elevation={4}
                    role="listbox"
                    aria-label="Search suggestions"
                    sx={{
                        position: 'absolute',
                        top: 'calc(100% + 8px)',
                        left: 0,
                        right: 0,
                        zIndex: 30,
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: '#f0e4c8',
                        bgcolor: 'common.white',
                        overflow: 'hidden',
                        maxHeight: 340,
                        overflowY: 'auto',
                    }}
                >
                    {loading && (
                        <Stack
                            direction="row"
                            spacing={1.5}
                            sx={{ alignItems: 'center', justifyContent: 'center', py: 2.5, px: 2 }}
                        >
                            <CircularProgress size={18} aria-label="Loading suggestions" />
                            <Typography variant="body2" color="text.secondary">
                                Searching...
                            </Typography>
                        </Stack>
                    )}

                    {!loading && suggestions.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ py: 2, px: 2.5, textAlign: 'left' }}>
                            No suggestions found for &ldquo;{trimmed}&rdquo;.
                        </Typography>
                    )}

                    {!loading && suggestions.length > 0 && (
                        <List disablePadding>
                            {suggestions.map((item, index) => (
                                <Box key={item.id}>
                                    {index > 0 && <Divider component="li" sx={{ borderColor: '#f5ecd7' }} />}
                                    <ListItemButton
                                        id={optionId(index)}
                                        role="option"
                                        aria-selected={index === activeIndex}
                                        selected={index === activeIndex}
                                        onClick={() => handleSelect(item)}
                                        sx={{
                                            px: 2.5,
                                            py: 1.5,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: 2,
                                            textAlign: 'left',
                                            '&:hover, &.Mui-selected': {
                                                bgcolor: '#fdf7ea',
                                            },
                                        }}
                                    >
                                        <Box sx={{ minWidth: 0, flex: 1 }}>
                                            <Typography
                                                variant="subtitle2"
                                                noWrap
                                                sx={{ fontWeight: 700, color: 'primary.main' }}
                                            >
                                                {item.title}
                                            </Typography>
                                            <Chip
                                                label={item.categoryName}
                                                size="small"
                                                sx={{
                                                    mt: 0.5,
                                                    height: 20,
                                                    bgcolor: '#fdf7ea',
                                                    color: 'primary.main',
                                                    fontWeight: 600,
                                                    fontSize: '0.7rem',
                                                }}
                                            />
                                        </Box>
                                        <Typography
                                            variant="subtitle2"
                                            sx={{
                                                fontWeight: 800,
                                                color: 'primary.main',
                                                whiteSpace: 'nowrap',
                                                flexShrink: 0,
                                            }}
                                        >
                                            {formatPrice(item.price)}
                                        </Typography>
                                    </ListItemButton>
                                </Box>
                            ))}
                        </List>
                    )}
                </Paper>
            )}
        </Box>
    );
}
