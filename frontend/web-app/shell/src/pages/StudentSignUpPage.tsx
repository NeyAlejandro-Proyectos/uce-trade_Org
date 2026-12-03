import { useState } from 'react';
import { Alert, Box, Paper, Typography } from '@mui/material';
import StudentSignUpForm from '../components/organisms/StudentSignUpForm';
import AccountTypeSelector, { type AccountType } from '../components/molecules/AccountTypeSelector';

export default function StudentSignUpPage({ onLogin }: { onLogin?: () => void }) {
    const [accountType, setAccountType] = useState<AccountType>('student');

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
            {accountType === 'student' ? (
                <StudentSignUpForm onSelectClient={() => setAccountType('client')} onLogin={onLogin} />
            ) : (
                // Client sign-up screen (UT-88) is in the backlog
                <Paper variant="outlined" sx={{ p: 4, borderRadius: 4, width: '100%', maxWidth: 440 }}>
                    <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                        Create your account
                    </Typography>
                    <AccountTypeSelector value="client" onChange={setAccountType} />
                    <Alert severity="info" sx={{ mt: 3 }}>Client sign-up will be available soon.</Alert>
                </Paper>
            )}
        </Box>
    );
}