import { Alert, Box, Paper, Stack, Typography } from '@mui/material';
import type { UseFormReturn } from 'react-hook-form';
import Button from '../atoms/Button';
import FormField from '../molecules/FormField';
import {
    formatCommissionPct,
    type CommissionSettings,
    type CommissionSettingsFormValues,
} from '../../model/commissionSettings';

type Props = {
    settings: CommissionSettings;
    form: UseFormReturn<CommissionSettingsFormValues>;
    onSubmit: () => void;
    isSaving: boolean;
    saved: boolean;
    onDismissSaved?: () => void;
};

// Admin commission settings form organism (UT-137, UT-138, US-21, FR-38).
export default function CommissionSettingsForm({
    settings,
    form,
    onSubmit,
    isSaving,
    saved,
    onDismissSaved,
}: Props) {
    const rootError = form.formState.errors.root?.message;

    return (
        <Box component="form" noValidate onSubmit={onSubmit}>
            {saved && (
                <Alert severity="success" onClose={onDismissSaved} sx={{ mb: 2.5 }}>
                    Saved. Platform commission updated to {formatCommissionPct(settings.commissionPercentage)}.
                </Alert>
            )}
            {rootError && (
                <Alert severity="error" sx={{ mb: 2.5 }}>
                    {rootError}
                </Alert>
            )}

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} sx={{ alignItems: 'flex-start' }}>
                <Paper
                    variant="outlined"
                    sx={{
                        p: 3,
                        flex: 1,
                        width: '100%',
                        borderRadius: 4,
                        bgcolor: '#FFF9EE',
                        borderColor: '#D9DEE7',
                    }}
                >
                    <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 800, color: 'primary.main' }}>
                        Current platform commission
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Active rate applied to new student ventures and purchases
                    </Typography>

                    <Typography
                        variant="h3"
                        component="p"
                        sx={{ fontWeight: 800, color: '#8A6100', mt: 2, mb: 1 }}
                    >
                        {formatCommissionPct(settings.commissionPercentage)}
                    </Typography>

                    {settings.updatedAt && (
                        <Typography variant="caption" color="text.secondary">
                            Last updated: {new Date(settings.updatedAt).toLocaleString()}
                        </Typography>
                    )}
                </Paper>

                <Paper variant="outlined" sx={{ p: 3, flex: 1.4, width: '100%', borderRadius: 4 }}>
                    <Typography variant="h6" component="h2" sx={{ fontWeight: 800, color: 'primary.main' }}>
                        Update commission percentage
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Enter a value between 0% and 100% (decimals allowed, e.g., 12.5)
                    </Typography>

                    <FormField
                        form={form}
                        name="commissionPercentage"
                        label="Commission percentage (%)"
                        type="number"
                        placeholder="10"
                        hint="Allowed range: 0 to 100"
                    />

                    <Alert severity="info" sx={{ mt: 2.5 }}>
                        Updating the platform commission applies to new ventures and purchases going forward without
                        altering completed historical transactions.
                    </Alert>

                    <Stack direction="row" spacing={2} sx={{ mt: 3, justifyContent: 'flex-end' }}>
                        <Button
                            variant="outlined"
                            fullWidth={false}
                            onClick={() => { form.reset(); onDismissSaved?.(); }}
                            disabled={isSaving}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" fullWidth={false} disabled={isSaving}>
                            {isSaving ? 'Saving...' : 'Save changes'}
                        </Button>
                    </Stack>
                </Paper>
            </Stack>
        </Box>
    );
}
