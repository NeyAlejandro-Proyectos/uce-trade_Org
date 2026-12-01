import { Box } from '@mui/material';
import StudentSignUpForm from '../components/organisms/StudentSignUpForm';

export default function StudentSignUpPage() {
    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 8 }}>
            <StudentSignUpForm />
        </Box>
    );
}