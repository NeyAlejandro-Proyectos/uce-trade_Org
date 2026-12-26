import { Paper, Stack, Typography } from '@mui/material';
import Button from '../atoms/Button';
import SellerVentureRow from '../molecules/SellerVentureRow';
import type { Venture } from '../../model/venture';

type Props = {
    ventures: Venture[];
    onCreate: () => void;
    onEdit: (venture: Venture) => void;
    onDelete: (venture: Venture) => void;
};

// Student ventures list organism with empty state (UT-99, UT-139).
export default function StudentVenturesList({ ventures, onCreate, onEdit, onDelete }: Props) {
    if (ventures.length === 0) {
        return (
            <Paper
                variant="outlined"
                sx={{
                    p: 5,
                    borderRadius: 4,
                    textAlign: 'center',
                    bgcolor: '#FFF9EE',
                    borderColor: '#D9DEE7',
                }}
            >
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main' }}>
                    You have no ventures yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3, maxWidth: 460, mx: 'auto' }}>
                    Publish your first student venture to start offering services on UCE Trade with a transparent
                    commission and net earnings preview.
                </Typography>
                <Button fullWidth={false} onClick={onCreate}>
                    Create your first venture
                </Button>
            </Paper>
        );
    }

    return (
        <Stack spacing={2}>
            {ventures.map((venture) => (
                <SellerVentureRow key={venture.id} venture={venture} onEdit={onEdit} onDelete={onDelete} />
            ))}
        </Stack>
    );
}
