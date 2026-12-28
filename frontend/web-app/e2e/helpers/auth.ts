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

    // 1. Llenar el correo en /login si la app lo pide antes de redirigir a Keycloak
    const appEmailInput = page
        .locator('input[type="email"]')
        .or(page.getByLabel(/email|correo|usuario/i))
        .first();
    if (await appEmailInput.isVisible().catch(() => false)) {
        await appEmailInput.fill(email);
    }

    // 2. Presionar Continue / Continuar (o login / sign in / iniciar sesión / entrar)
    const loginButton = page
        .getByRole('button', { name: /continue|continuar|iniciar sesión|login|sign in|entrar/i })
        .first();
    if (await loginButton.isVisible().catch(() => false)) {
        await loginButton.click();
    }

    // 3. Esperar a entrar a Keycloak (mismo dominio, ruta /auth/realms/)
    await page.waitForURL((url) => url.pathname.startsWith('/auth/realms/'), { timeout: 20_000 }).catch(() => {
        // Por si ya muestra el formulario en el flujo actual
    });

    // 4. En Keycloak, username es opcional porque la app envía login_hint
    const usernameField = page.locator('#username').or(page.getByLabel(/username|email|correo|usuario/i)).first();
    if (await usernameField.isVisible().catch(() => false)) {
        const currentValue = await usernameField.inputValue().catch(() => '');
        if (!currentValue) {
            await usernameField.fill(email);
        }
    }

    const passwordField = page.locator('#password').or(page.getByLabel(/password|contraseña/i)).first();
    const submitButton = page.locator('#kc-login').or(page.getByRole('button', { name: /sign in|iniciar sesión|log in|entrar/i })).first();

    await expect(passwordField).toBeVisible({ timeout: 20_000 });
    await passwordField.fill(password);
    await submitButton.click();

    // Esperar a volver a la app ya logueado
    await page.waitForURL(
        (url) => !url.pathname.startsWith('/auth/') && !url.pathname.startsWith('/login'),
        { timeout: 30_000 }
    );
}

export async function logout(page: Page) {
    const logoutBtn = page.getByRole('button', { name: /cerrar sesión|log ?out|sign out|salir/i }).first();
    await expect(logoutBtn).toBeVisible();
    await logoutBtn.click();
    await page.waitForURL(/\/login/, { timeout: 20_000 });
}