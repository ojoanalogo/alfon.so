import { test, expect } from '@playwright/test';
import { waitWindowStable } from './helpers';

const MISSING = '/no/existe';

test('a missing page opens the 404 window in the desktop', async ({ page }) => {
  const response = await page.goto(MISSING);
  expect(response?.status()).toBe(404);
  await page.waitForSelector('.desktop-boot-overlay', { state: 'detached' });
  await waitWindowStable(page, 'not-found');

  const notFound = page.locator('[data-window-id="not-found"]');
  await expect(notFound.getByRole('heading', { name: 'Esta página no existe' })).toBeVisible();
  await expect(notFound.getByText(MISSING, { exact: true })).toBeVisible();
  await expect(page.locator('[data-window-id="about"]')).toHaveAttribute('inert');

  for (const [name, id] of [
    ['Blog', 'blog'],
    ['Juegos', 'games'],
    ['Acerca', 'about'],
  ]) {
    await notFound.getByRole('button', { name }).click();
    await waitWindowStable(page, id);
    // Moving on drops the missing URL, but the 404 window still names it.
    await expect(page).toHaveURL('/');
    await expect(notFound.getByText(MISSING, { exact: true })).toBeVisible();
    // Bring the 404 window back in front of the app it just opened.
    await page.locator('[data-taskbar-window="not-found"]').click();
  }

  // Home is the normal desktop again, without the 404 window.
  await page.reload();
  await waitWindowStable(page, 'about');
  await expect(notFound).toHaveCount(0);
});

test('a missing page shows the simple 404 on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(MISSING);

  await expect(page.getByRole('heading', { name: 'Esta página no existe' })).toBeVisible();
  await expect(page.getByText(MISSING, { exact: true })).toBeVisible();
  await expect(page.locator('[data-window-id]')).toHaveCount(0);
  const card = page.getByRole('region', { name: 'Página no encontrada' });
  await expect(card.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/');
  await expect(card.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog');
});
