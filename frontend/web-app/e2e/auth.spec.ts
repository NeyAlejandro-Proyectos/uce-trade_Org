import { expect, test } from '@playwright/test';
import { getCreds, loginViaKeycloak, logout, type E2ERole } from './helpers/auth';

const ROLES: E2ERole[] = ['STUDENT', 'CLIENT', 'ADMIN'];

for (const role of ROLES) {
    test(`UT-160: ${role} can log in via Keycloak QA, land on role route, and log out`, async ({ page }) => {
        const { email, password, expectedPath } = getCreds(role);

        await loginViaKeycloak(page, email, password);
        await expect(page).toHaveURL(new RegExp(`${expectedPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|[?#])`));

        await logout(page);
        await expect(page).toHaveURL(/\/login/);
    });
}