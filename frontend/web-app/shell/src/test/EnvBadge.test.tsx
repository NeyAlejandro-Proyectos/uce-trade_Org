// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EnvBadge } from '../components/atoms/EnvBadge';
describe('EnvBadge', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('renders QA badge when VITE_APP_ENV is qa', () => {
        vi.stubEnv('VITE_APP_ENV', 'qa');
        render(<EnvBadge />);
        expect(screen.getByText('QA')).toBeInTheDocument();
    });

    it('renders PROD badge when VITE_APP_ENV is prod', () => {
        vi.stubEnv('VITE_APP_ENV', 'prod');
        render(<EnvBadge />);
        expect(screen.getByText('PROD')).toBeInTheDocument();
    });

    it('renders nothing when VITE_APP_ENV is not set', () => {
        vi.stubEnv('VITE_APP_ENV', '');
        const { container } = render(<EnvBadge />);
        expect(container).toBeEmptyDOMElement();
    });
});