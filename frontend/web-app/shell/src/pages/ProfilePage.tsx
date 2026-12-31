import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material';
import ProfileForm from '../components/organisms/ProfileForm';
import { useMyProfile } from '../hooks/useMyProfile';

type Props = { onBack?: () => void };

export default function ProfilePage({ onBack }: Props) {
    const {
        profile,
        isLoading,
        isError,
        isStudent,
        form,
        onSubmit,
        isSaving,
        saved,
        onUploadAvatar,
        onRemoveAvatar,
        isUploadingAvatar,
        isRemovingAvatar,
        avatarError,
    } = useMyProfile();
    const rootError = form.formState.errors.root?.message;

    return (
        <Box sx={{ maxWidth: 1100, mx: 'auto', px: 2, py: 6 }}>
            {onBack && (
                <Button variant="text" onClick={onBack} sx={{ mb: 2 }}>
                    ← Back
                </Button>
            )}
            <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                My profile
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
                {isStudent ? 'Keep your info up to date so clients can trust you.' : 'Keep your info up to date.'}
            </Typography>

            {isLoading && <CircularProgress />}
            {isError && <Alert severity="error">We could not load your profile. Try again later.</Alert>}
            {saved && <Alert severity="success" sx={{ mb: 2 }}>Your profile was updated.</Alert>}
            {rootError && <Alert severity="error" sx={{ mb: 2 }}>{rootError}</Alert>}

            {profile && (
                <ProfileForm
                    profile={profile}
                    isStudent={isStudent}
                    form={form}
                    onSubmit={onSubmit}
                    isSaving={isSaving}
                    onUploadAvatar={onUploadAvatar}
                    onRemoveAvatar={onRemoveAvatar}
                    isUploadingAvatar={isUploadingAvatar}
                    isRemovingAvatar={isRemovingAvatar}
                    avatarError={avatarError}
                />
            )}
        </Box>
    );
}
