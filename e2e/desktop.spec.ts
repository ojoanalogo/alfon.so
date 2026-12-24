import { test, expect } from '@playwright/test';
import { STORAGE } from '../src/lib/storage';
import { gotoDesktop, openApp } from './helpers';

const isDark = (page: import('@playwright/test').Page) =>
  page.evaluate(() => document.documentElement.classList.contains('dark'));

test.describe('theme persistence', () => {
  test('selecting a theme from the taskbar dropdown persists across reload', async ({ page }) => {
    await gotoDesktop(page);
    const before = await isDark(page);

    const themeTrigger = page.locator(
      '[aria-label="Bandeja del sistema"] [data-tooltip="Cambiar tema"]',
    );
    await themeTrigger.click();
    await page.getByRole('option', { name: before ? 'Claro' : 'Oscuro' }).click();
    const toggled = await isDark(page);
    expect(toggled).not.toBe(before);
    const preference = toggled ? 'dark' : 'light';
    expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE.theme)).toBe(preference);

    // Block script requests on reload so the inline bootstrap runs without hydration.
    await page.route('**/*', (route) =>
      route.request().resourceType() === 'script' ? route.abort() : route.continue(),
    );
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-window-id="about"]')).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('data-theme-preference', preference);
    expect(await isDark(page)).toBe(toggled);
  });
});

test.describe('desktop interactions', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDesktop(page);
  });

  test('an app keeps its state across close and reopen', async ({ page }) => {
    await openApp(page, 'terminal');
    const input = page.locator('#terminal-input');
    await input.click();
    await input.fill('zzqqxx');
    await input.press('Enter');

    const term = page.locator('[data-window-id="terminal"]');
    await expect(term).toContainText('zzqqxx'); // the command echoes into history

    // Close — the body stays mounted (wasOpened latch), so its state survives.
    await page.locator('[data-window-id="terminal"] [aria-label="Cerrar ventana"]').click();
    await expect(term).toHaveAttribute('inert', '');
    await openApp(page, 'terminal');

    await expect(page.locator('[data-window-id="terminal"]')).toContainText('zzqqxx');
  });

  test('dragging a desktop icon onto the trash removes it', async ({ page }) => {
    const icon = page.locator('[data-icon-id="notes"]');
    await expect(icon).toBeVisible();
    const ib = (await icon.boundingBox())!;
    const tb = (await page.locator('[aria-label="Papelera"]').boundingBox())!;

    await page.mouse.move(ib.x + ib.width / 2, ib.y + ib.height / 2);
    await page.mouse.down();
    // Pass the drag threshold, then drop over the trash.
    await page.mouse.move(ib.x + ib.width / 2 + 12, ib.y + ib.height / 2 + 12, { steps: 3 });
    await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2, { steps: 10 });
    await page.mouse.up();

    await expect(page.locator('[data-icon-id="notes"]')).toHaveCount(0);
  });
});
