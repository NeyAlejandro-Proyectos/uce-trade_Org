import { useRef, useState, type ChangeEvent } from 'react';
import {
    Alert,
    Avatar,
    Box,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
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
    onUploadAvatar?: (file: File) => void;
    onRemoveAvatar?: () => void;
    isUploadingAvatar?: boolean;
    isRemovingAvatar?: boolean;
    avatarError?: string | null;
}

function initials(name: string) {
    return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

export default function ProfileForm({
    profile,
    isStudent,
    form,
    onSubmit,
    isSaving,
    onUploadAvatar,
    onRemoveAvatar,
    isUploadingAvatar = false,
    isRemovingAvatar = false,
    avatarError = null,
}: ProfileFormProps) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);
    const isBusyWithAvatar = isUploadingAvatar || isRemovingAvatar;
    const displayName = profile.fullName || profile.email;

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file && onUploadAvatar) {
            onUploadAvatar(file);
        }
    };

    const handleConfirmRemove = () => {
        setConfirmRemoveOpen(false);
        onRemoveAvatar?.();
    };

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

                    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', my: 2, flexWrap: 'wrap' }}>
                        <Avatar
                            src={profile.avatarUrl ?? undefined}
                            alt={displayName}
                            data-testid="profile-avatar"
                            sx={{ width: 56, height: 56, bgcolor: '#FDF3DC', color: 'primary.main', fontWeight: 700 }}
                        >
                            {initials(displayName)}
                        </Avatar>
                        <Box sx={{ flex: 1, minWidth: 160 }}>
                            <Typography sx={{ fontWeight: 700 }}>{profile.fullName}</Typography>
                            {(onUploadAvatar || onRemoveAvatar) && (
                                <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                                    {onUploadAvatar && (
                                        <>
                                            <input
                                                ref={fileInputRef}
                                                id="profile-photo-input"
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                aria-label="Profile photo"
                                                data-testid="profile-photo-input"
                                                hidden
                                                onChange={handleFileChange}
                                            />
                                            <Button
                                                variant="outlined"
                                                fullWidth={false}
                                                onClick={() => fileInputRef.current?.click()}
                                                disabled={isBusyWithAvatar || isSaving}
                                            >
                                                {isUploadingAvatar ? 'Uploading...' : 'Change photo'}
                                            </Button>
                                        </>
                                    )}
                                    {onRemoveAvatar && profile.avatarUrl && (
                                        <Button
                                            variant="text"
                                            color="error"
                                            fullWidth={false}
                                            onClick={() => setConfirmRemoveOpen(true)}
                                            disabled={isBusyWithAvatar || isSaving}
                                        >
                                            {isRemovingAvatar ? 'Removing...' : 'Remove photo'}
                                        </Button>
                                    )}
                                </Stack>
                            )}
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                JPEG, PNG or WebP · max 2 MB
                            </Typography>
                        </Box>
                    </Stack>

                    {avatarError && (
                        <Alert severity="error" role="alert" sx={{ mb: 2 }}>
                            {avatarError}
                        </Alert>
                    )}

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

            <Dialog
                open={confirmRemoveOpen}
                onClose={isRemovingAvatar ? undefined : () => setConfirmRemoveOpen(false)}
                aria-labelledby="remove-photo-dialog-title"
                aria-describedby="remove-photo-dialog-description"
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle id="remove-photo-dialog-title" sx={{ fontWeight: 800, color: 'primary.main' }}>
                    Remove profile photo?
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="remove-photo-dialog-description">
                        Are you sure you want to remove your profile photo? Your initials will be shown instead.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
                    <Button
                        variant="outlined"
                        fullWidth={false}
                        onClick={() => setConfirmRemoveOpen(false)}
                        disabled={isRemovingAvatar}
                    >
                        Cancel
                    </Button>
                    <Button
                        color="error"
                        fullWidth={false}
                        onClick={handleConfirmRemove}
                        disabled={isRemovingAvatar}
                    >
                        {isRemovingAvatar ? 'Removing...' : 'Confirm'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
