import { expect, type Page } from '@playwright/test';

export type E2ERole = 'STUDENT' | 'CLIENT' | 'ADMIN';

export type RoleCreds = {
    role: E2ERole;
    email: string;
    password: string;
    expectedPath: string;
};

const KEYCLOAK_ORIGIN = process.env.E2E_KEYCLOAK_URL || 'https://grupo7qa.programacionwebuce.net';

const EXPECTED_PATH_MAP: Record<E2ERole, string> = {
    STUDENT: '/student/dashboard',
    CLIENT: '/home',
    ADMIN: '/admin/dashboard',
};

export function getCreds(role: E2ERole): RoleCreds {
    const email = process.env[`E2E_${role}_EMAIL`];
    const password = process.env[`E2E_${role}_PASSWORD`];

    if (!email || !password) {
        throw new Error(`Missing E2E_${role}_EMAIL or E2E_${role}_PASSWORD environment variable`);
    }

    return {
        role,
        email,
        password,
        expectedPath: EXPECTED_PATH_MAP[role],
    };
}

export async function loginViaKeycloak(page: Page, email: string, password: string) {
    await page.goto('/login');

    const loginButton = page.getByRole('button', { name: /iniciar sesión|login|sign in|entrar/i });
    if (await loginButton.isVisible().catch(() => false)) {
        await loginButton.click();
    }

    // Espera a entrar al formulario de Keycloak (QA) si hay redirección PKCE
    await page.waitForURL((url) => url.origin === new URL(KEYCLOAK_ORIGIN).origin || url.pathname.includes('/auth/'), {
        timeout: 20_000,
    }).catch(() => {
        // Algunos flujos embeben o ya muestran el formulario en el mismo origen
    });

    const usernameField = page.locator('#username').or(page.getByLabel(/username|email|correo|usuario/i));
    const passwordField = page.locator('#password').or(page.getByLabel(/password|contraseña/i));
    const submitButton = page.locator('#kc-login').or(page.getByRole('button', { name: /sign in|iniciar sesión|log in|entrar/i }));

    await usernameField.first().fill(email);
    await passwordField.first().fill(password);
    await submitButton.first().click();

    await page.waitForURL(
        (url) =>
            url.origin !== new URL(KEYCLOAK_ORIGIN).origin &&
            !url.pathname.includes('/auth/callback') &&
            !url.pathname.includes('/login'),
        { timeout: 30_000 }
    );
}

export async function logout(page: Page) {
    const logoutBtn = page.getByRole('button', { name: /cerrar sesión|logout|sign out|salir/i }).first();
    await expect(logoutBtn).toBeVisible();
    await logoutBtn.click();
    await page.waitForURL(/\/login/, { timeout: 20_000 });
}