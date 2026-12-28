import { expect, test } from '@playwright/test';
import { getCreds, loginViaKeycloak } from './helpers/auth';

test('UT-160: student can create (PENDING), edit, and delete a venture', async ({ page }) => {
    const { email, password } = getCreds('STUDENT');
    const uniqueSuffix = Date.now();
    const initialTitle = `E2E Venture ${uniqueSuffix}`;
    const updatedTitle = `E2E Venture Edited ${uniqueSuffix}`;

    await loginViaKeycloak(page, email, password);

    // Navegar a My ventures desde la UI (sin page.goto para no perder los tokens en memoria)
    const myVenturesNav = page
        .getByRole('link', { name: /my ventures|mis emprendimientos|ventures|emprendimientos/i })
        .or(page.getByRole('button', { name: /my ventures|mis emprendimientos|ventures|emprendimientos/i }))
        .first();
    await expect(myVenturesNav).toBeVisible({ timeout: 15_000 });
    await myVenturesNav.click();
    await expect(page).toHaveURL(/\/student\/ventures/);

    // 1. Crear emprendimiento (debe quedar en PENDING)
    await page.getByRole('button', { name: /nuevo|crear|new|create/i }).first().click();
    await page.getByLabel(/nombre|título|title|name/i).first().fill(initialTitle);
    await page.getByLabel(/descripción|description/i).first().fill('Venture created by Playwright E2E');
    await page.getByLabel(/precio|price/i).first().fill('15.00');
    await page.getByRole('button', { name: /guardar|crear|create|save|submit/i }).last().click();

    await expect(page.getByText(initialTitle)).toBeVisible();
    await expect(page.getByText(/PENDING|PENDIENTE/i).first()).toBeVisible();

    // 2. Editar emprendimiento
    const ventureRow = page.locator('article, tr, [data-testid*="venture"], .MuiCard-root').filter({ hasText: initialTitle }).first();
    const editTarget = (await ventureRow.count()) > 0 ? ventureRow : page;
    await editTarget.getByRole('button', { name: /editar|edit/i }).first().click();

    await page.getByLabel(/nombre|título|title|name/i).first().fill(updatedTitle);
    await page.getByRole('button', { name: /guardar|actualizar|save|update/i }).last().click();
    await expect(page.getByText(updatedTitle)).toBeVisible();

    // 3. Eliminar emprendimiento
    const updatedRow = page.locator('article, tr, [data-testid*="venture"], .MuiCard-root').filter({ hasText: updatedTitle }).first();
    const deleteTarget = (await updatedRow.count()) > 0 ? updatedRow : page;
    await deleteTarget.getByRole('button', { name: /eliminar|borrar|delete/i }).first().click();

    const confirmBtn = page.getByRole('button', { name: /confirmar|sí|delete|eliminar/i }).last();
    if (await confirmBtn.isVisible().catch(() => false)) {
        await confirmBtn.click();
    }

    await expect(page.getByText(updatedTitle)).toHaveCount(0);
});