import { Avatar, Box, Paper, Stack, Typography } from '@mui/material';
import type { UseFormReturn } from 'react-hook-form';
import FormField from '../molecules/FormField';
import TextInput from '../atoms/TextInput';
import Button from '../atoms/Button';
import type { ProfileForm as ProfileFormValues, UserProfile } from '../../model/profile';

interface ProfileFormProps {
    profile: UserProfile;
    isStudent: boolean;
    form: UseFormReturn<ProfileFormValues>;
    onSubmit: () => void;
    isSaving: boolean;
}

function initials(name: string) {
    return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

export default function ProfileForm({ profile, isStudent, form, onSubmit, isSaving }: ProfileFormProps) {
    return (
        <Box component="form" noValidate onSubmit={onSubmit}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} sx={{ alignItems: 'flex-start' }}>
                {/* Public profile */}
                <Paper variant="outlined" sx={{ p: 3, flex: 1, width: '100%', borderRadius: 4 }}>
                    {/* h2 keeps the heading order after the page h1 (UT-159) */}
                    <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>Public profile</Typography>
                    <Typography variant="caption" color="text.secondary">
                        {isStudent ? 'This is what clients see on your ventures' : 'This is what other users see'}
                    </Typography>

                    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', my: 2 }}>
                        <Avatar src={profile.avatarUrl ?? undefined} sx={{ width: 56, height: 56, bgcolor: '#FDF3DC', color: 'primary.main', fontWeight: 700 }}>
                            {initials(profile.fullName || profile.email)}
                        </Avatar>
                        <Typography sx={{ fontWeight: 700 }}>{profile.fullName}</Typography>
                    </Stack>

                    <FormField form={form} name="fullName" label="Display name" />
                    {isStudent && <FormField form={form} name="faculty" label="Faculty / career" />}
                    <FormField form={form} name="bio" label="About me" multiline rows={3}
                               hint={isStudent ? 'Shown on your venture pages' : undefined} />
                    <FormField form={form} name="avatarUrl" label="Photo URL (optional)"
                               placeholder="https://..." hint="Must start with https://" />
                </Paper>

                {/* Private information */}
                <Paper variant="outlined" sx={{ p: 3, flex: 1, width: '100%', borderRadius: 4 }}>
                    <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>Private information</Typography>
                    <Typography variant="caption" color="text.secondary">
                        Only you can see this
                    </Typography>

                    {/* Read-only instead of disabled keeps readable contrast (UT-159, WCAG 1.4.3) */}
                    <TextInput label="Email" name="email" value={profile.email}
                               slotProps={{ input: { readOnly: true } }}
                               helperText="Read-only · linked to your account" />
                    <FormField form={form} name="phone" label="Phone" placeholder="0991234567"
                               hint="Optional · 10 digits, starts with 09" />

                    <Stack direction="row" spacing={2} sx={{ mt: 3, justifyContent: 'flex-end' }}>
                        <Button variant="outlined" fullWidth={false} onClick={() => form.reset()} disabled={isSaving}>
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