import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
    palette: {
        primary: { main: '#0d2149' },
        secondary: { main: '#efb034' },
    },
    typography: {
        fontFamily: 'Nunito, Arial, sans-serif',
        button: { textTransform: 'none', fontWeight: 700 },
    },
    shape: { borderRadius: 12 },
    components: {
        MuiButton: {
            styleOverrides: { root: { borderRadius: 999, paddingTop: 12, paddingBottom: 12 } },
        },
    },
});