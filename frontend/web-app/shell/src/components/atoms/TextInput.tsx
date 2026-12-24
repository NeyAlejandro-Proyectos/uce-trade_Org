import { useId } from 'react';
import { Box, InputLabel, TextField, type TextFieldProps } from '@mui/material';

export default function TextInput({ label, id, ...props }: TextFieldProps) {
    // Every field gets an id so its visible label is linked to it (UT-159, WCAG 1.3.1 / 4.1.2)
    const autoId = useId();
    const inputId = id ?? props.name ?? autoId;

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