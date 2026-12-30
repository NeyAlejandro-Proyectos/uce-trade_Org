import * as Sentry from '@sentry/react';

// Maps Vite's VITE_APP_ENV (qa | prod) to the Sentry environment label (UT-179).
export function resolveSentryEnvironment(appEnv?: string): string {
    const normalized = (appEnv ?? '').trim().toLowerCase();
    if (normalized === 'qa') return 'QA';
    if (normalized === 'prod' || normalized === 'production') return 'PROD';
    return 'local';
}

// Initializes Sentry error monitoring when VITE_SENTRY_DSN is provided at build time.
// Operates as a safe no-op in local development and tests when no DSN is configured.
export function initSentry(): boolean {
    const dsn = (import.meta.env.VITE_SENTRY_DSN ?? '').trim();
    if (!dsn) {
        return false;
    }

    Sentry.init({
        dsn,
        environment: resolveSentryEnvironment(import.meta.env.VITE_APP_ENV),
        tracesSampleRate: 0.1,
        // Sentry 11 collects user data by default, so every source is disabled.
        dataCollection: {
            userInfo: false,
            cookies: false,
            httpHeaders: false,
            httpBodies: [],
            urlQueryParams: false,
        },
    });
    return true;
}
