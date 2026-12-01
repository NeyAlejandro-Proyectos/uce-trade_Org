import { Container, Typography } from '@mui/material';
import StudentSignUpForm from '../components/organisms/StudentSignUpForm';

export default function StudentSignUpPage() {
    return (
        <Container maxWidth="xs" sx={{ mt: 6 }}>
            <Typography variant="h5" color="primary" gutterBottom>
                Create your UCE Student account
            </Typography>
            <StudentSignUpForm />
        </Container>
    );
}