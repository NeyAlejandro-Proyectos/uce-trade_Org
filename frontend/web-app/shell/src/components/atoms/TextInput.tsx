import { Box, InputLabel, TextField, type TextFieldProps } from '@mui/material';

export default function TextInput({ label, id, ...props }: TextFieldProps) {
    const inputId = id ?? props.name;

    return (
        <Box sx={{ mt: 2 }}>
            {label && (
                <InputLabel htmlFor={inputId} sx={{ mb: 0.75, fontWeight: 600, color: 'text.primary' }}>
                    {label}
                </InputLabel>
            )}
            <TextField id={inputId} fullWidth variant="outlined" size="small" {...props} />
        </Box>
    );
}