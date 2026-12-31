import '@fontsource/nunito/400.css';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/800.css';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router';
import App from './App';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { theme } from './styles/theme';
import * as Sentry from '@sentry/react';
import { registerNativeAuthListener } from './config/nativeAuth';
import { initSentry } from './config/sentry';
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: { retry: 1, staleTime: 60_000 },
    },
});

initSentry();
registerNativeAuthListener();
createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <Sentry.ErrorBoundary fallback={<p>Something went wrong. Please reload the page.</p>}>
            <BrowserRouter>
                <QueryClientProvider client={queryClient}>
                    <ThemeProvider theme={theme}>
                        <CssBaseline />
                        <App />
                    </ThemeProvider>
                </QueryClientProvider>
            </BrowserRouter>
        </Sentry.ErrorBoundary>
    </StrictMode>
);