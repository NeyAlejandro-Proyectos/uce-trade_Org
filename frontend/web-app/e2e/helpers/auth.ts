import { expect, type Page } from '@playwright/test';

export type E2ERole = 'STUDENT' | 'CLIENT' | 'ADMIN';

export type RoleCreds = {
    role: E2ERole;
    email: string;
    password: string;
    expectedPath: string;
};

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

    // Esperar a entrar a Keycloak (mismo dominio, ruta /auth/realms/)
    await page.waitForURL((url) => url.pathname.startsWith('/auth/realms/'), { timeout: 20_000 }).catch(() => {
        // Por si ya muestra el formulario en el flujo actual
    });

    const usernameField = page.locator('#username').or(page.getByLabel(/username|email|correo|usuario/i));
    const passwordField = page.locator('#password').or(page.getByLabel(/password|contraseña/i));
    const submitButton = page.locator('#kc-login').or(page.getByRole('button', { name: /sign in|iniciar sesión|log in|entrar/i }));

    await usernameField.first().fill(email);
    await passwordField.first().fill(password);
    await submitButton.first().click();

    // Esperar a volver a la app ya logueado
    await page.waitForURL(
        (url) => !url.pathname.startsWith('/auth/') && !url.pathname.startsWith('/login'),
        { timeout: 30_000 }
    );
}

export async function logout(page: Page) {
    const logoutBtn = page.getByRole('button', { name: /cerrar sesión|logout|sign out|salir/i }).first();
    await expect(logoutBtn).toBeVisible();
    await logoutBtn.click();
    await page.waitForURL(/\/login/, { timeout: 20_000 });
}