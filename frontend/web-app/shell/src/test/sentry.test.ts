import { describe, expect, it } from 'vitest';
import { initSentry, resolveSentryEnvironment } from '../config/sentry';

describe('Sentry configuration (UT-179)', () => {
    it('maps VITE_APP_ENV to QA, PROD, or local', () => {
        expect(resolveSentryEnvironment('qa')).toBe('QA');
        expect(resolveSentryEnvironment('QA')).toBe('QA');
        expect(resolveSentryEnvironment('prod')).toBe('PROD');
        expect(resolveSentryEnvironment('production')).toBe('PROD');
        expect(resolveSentryEnvironment('')).toBe('local');
        expect(resolveSentryEnvironment(undefined)).toBe('local');
    });

    it('stays disabled when VITE_SENTRY_DSN is not configured', () => {
        expect(initSentry()).toBe(false);
    });
});
