import { ToggleButton, ToggleButtonGroup } from '@mui/material';

export type AccountType = 'student' | 'client';

type Props = {
    value: AccountType;
    onChange: (value: AccountType) => void;
};

export default function AccountTypeSelector({ value, onChange }: Props) {
    return (
        <ToggleButtonGroup
            value={value}
            exclusive
            fullWidth
            onChange={(_, next: AccountType | null) => next && onChange(next)}
            sx={{
                mt: 2,
                p: 0.5,
                borderRadius: 999,
                border: 1,
                borderColor: 'divider',
                '& .MuiToggleButtonGroup-grouped': {
                    border: 0,
                    borderRadius: '999px !important',
                    textTransform: 'none',
                    fontWeight: 700,
                    py: 1,
                },
                '& .Mui-selected, & .Mui-selected:hover': {
                    bgcolor: 'primary.main',
                    color: 'common.white',
                },
            }}
        >
            <ToggleButton value="student">Student</ToggleButton>
            <ToggleButton value="client">Client</ToggleButton>
        </ToggleButtonGroup>
    );
}