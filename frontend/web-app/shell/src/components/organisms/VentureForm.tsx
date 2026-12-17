import { Alert, Box, InputLabel, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { Controller, type UseFormReturn } from 'react-hook-form';
import Button from '../atoms/Button';
import CommissionPreview from '../molecules/CommissionPreview';
import FormField from '../molecules/FormField';
import type { CommissionPreviewResult, VentureCategory, VentureFormValues } from '../../model/venture';

type Props = {
    mode: 'create' | 'edit';
    form: UseFormReturn<VentureFormValues>;
    categories: VentureCategory[];
    commissionPreview: CommissionPreviewResult;
    isFallbackCommission?: boolean;
    isSaving: boolean;
    onSubmit: () => void;
    onCancel: () => void;
};

// Venture create/edit form organism (UT-6 §2, UT-99, US-05, FR-37).
export default function VentureForm({
    mode,
    form,
    categories,
    commissionPreview,
    isFallbackCommission = false,
    isSaving,
    onSubmit,
    onCancel,
}: Props) {
    const rootError = form.formState.errors.root?.message;
    const categoryError = form.formState.errors.categoryId?.message;

    return (
        <Box component="form" noValidate onSubmit={onSubmit}>
            {rootError && (
                <Alert severity="error" sx={{ mb: 2.5 }}>
                    {rootError}
                </Alert>
            )}

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} sx={{ alignItems: 'flex-start' }}>
                <Paper variant="outlined" sx={{ p: 3, flex: 1.4, width: '100%', borderRadius: 4 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main' }}>
                        {mode === 'edit' ? 'Edit venture' : 'New venture'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Describe the service you offer to the UCE Trade community
                    </Typography>

                    <FormField
                        form={form}
                        name="title"
                        label="Service title"
                        placeholder="e.g. Custom Brand Identity & Logo Pack"
                    />

                    <Box sx={{ mt: 2 }}>
                        <InputLabel htmlFor="venture-category" sx={{ mb: 0.75, fontWeight: 600, color: 'text.primary' }}>
                            Category
                        </InputLabel>
                        <Controller
                            control={form.control}
                            name="categoryId"
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    id="venture-category"
                                    select
                                    fullWidth
                                    size="small"
                                    error={Boolean(categoryError)}
                                    helperText={categoryError ?? 'Select the category that best matches your service'}
                                >
                                    {categories.map((cat) => (
                                        <MenuItem key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            )}
                        />
                    </Box>

                    <FormField
                        form={form}
                        name="price"
                        label="Service price (USD)"
                        type="number"
                        placeholder="30.00"
                        hint="Must be greater than $0.00"
                    />

                    <FormField
                        form={form}
                        name="description"
                        label="Description"
                        multiline
                        rows={4}
                        placeholder="Include what your service covers, deliverables, and turnaround time."
                        hint="10–1000 characters"
                    />
                </Paper>

                <Paper variant="outlined" sx={{ p: 3, flex: 1, width: '100%', borderRadius: 4 }}>
                    <CommissionPreview preview={commissionPreview} isFallbackRate={isFallbackCommission} />

                    <Alert severity="info" sx={{ mt: 2.5 }}>
                        {mode === 'create'
                            ? 'New ventures are submitted with Pending status and become visible in the catalog once approved by an administrator.'
                            : 'Changes to your venture will be saved immediately.'}
                    </Alert>

                    <Stack direction="row" spacing={2} sx={{ mt: 3, justifyContent: 'flex-end' }}>
                        <Button variant="outlined" fullWidth={false} onClick={onCancel} disabled={isSaving}>
                            Cancel
                        </Button>
                        <Button type="submit" fullWidth={false} disabled={isSaving}>
                            {isSaving
                                ? 'Saving...'
                                : mode === 'edit'
                                  ? 'Save changes'
                                  : 'Create venture'}
                        </Button>
                    </Stack>
                </Paper>
            </Stack>
        </Box>
    );
}
