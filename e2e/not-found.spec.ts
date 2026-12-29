import { test, expect } from '@playwright/test';
import { waitWindowStable } from './helpers';

const MISSING = '/no/existe';

test('a missing page opens the 404 window in the desktop', async ({ page }) => {
  const response = await page.goto(MISSING);
  expect(response?.status()).toBe(404);
  await page.waitForSelector('.desktop-boot-overlay', { state: 'detached' });
  await waitWindowStable(page, 'not-found');

  const notFound = page.locator('[data-window-id="not-found"]');
  await expect(notFound.getByRole('heading', { name: '404' })).toBeVisible();
  await expect(notFound.getByText(MISSING, { exact: true })).toBeVisible();
  await expect(page.locator('[data-window-id="about"]')).toHaveAttribute('inert');

  await notFound.getByRole('button', { name: 'publicaciones del blog' }).click();
  await waitWindowStable(page, 'blog');

  // Home is the normal desktop again, without the 404 window.
  await page.locator('[data-taskbar-window="not-found"]').click();
  await notFound.getByRole('link', { name: 'página principal' }).click();
  await expect(page).toHaveURL('/');
  await waitWindowStable(page, 'about');
  await expect(notFound).toHaveCount(0);
});

test('a missing page shows the simple 404 on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(MISSING);

  await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
  await expect(page.getByText(MISSING, { exact: true })).toBeVisible();
  await expect(page.locator('[data-window-id]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'publicaciones del blog' })).toHaveAttribute(
    'href',
    '/blog',
  );
});
