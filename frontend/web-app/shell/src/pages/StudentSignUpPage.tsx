import { useState } from 'react';
import { Box } from '@mui/material';
import StudentSignUpForm from '../components/organisms/StudentSignUpForm';
import ClientSignUpForm from '../components/organisms/ClientSignUpForm';
import { type AccountType } from '../components/molecules/AccountTypeSelector';

type Props = {
    onLogin?: () => void;
};

export default function StudentSignUpPage({ onLogin }: Props) {
    const [accountType, setAccountType] = useState<AccountType>('student');

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
            {accountType === 'student' ? (
                <StudentSignUpForm onSelectClient={() => setAccountType('client')} onLogin={onLogin} />
            ) : (
                <ClientSignUpForm onSelectStudent={() => setAccountType('student')} onLogin={onLogin} />
            )}
        </Box>
    );
}