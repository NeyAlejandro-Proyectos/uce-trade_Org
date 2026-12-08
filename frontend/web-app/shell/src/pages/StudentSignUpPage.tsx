import { useState } from 'react';
import { Box } from '@mui/material';
import StudentSignUpForm from '../components/organisms/StudentSignUpForm';
import ClientSignUpForm from '../components/organisms/ClientSignUpForm';
import { type AccountType } from '../components/molecules/AccountTypeSelector';

export default function StudentSignUpPage() {
    const [accountType, setAccountType] = useState<AccountType>('student');

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
            {accountType === 'student' ? (
                <StudentSignUpForm onSelectClient={() => setAccountType('client')} />
            ) : (
                <ClientSignUpForm onSelectStudent={() => setAccountType('student')} />
            )}
        </Box>
    );
}