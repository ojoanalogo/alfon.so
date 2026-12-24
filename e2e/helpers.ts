import { expect, type Page, type Locator } from '@playwright/test';

/** Navigate to the desktop and wait until it has hydrated + placed its windows. */
export async function gotoDesktop(page: Page) {
  await page.goto('/');
  await page.waitForSelector('[data-window-id="about"]');
  // The boot overlay sits above the whole desktop and intercepts pointer events
  // until it unmounts. Playwright's actionable clicks auto-wait for it to clear,
  // but raw `page.mouse` gestures fire into whatever is on top — so block until
  // it's gone, making the desktop genuinely interactive for both.
  await page.waitForSelector('.desktop-boot-overlay', { state: 'detached' });
  // The centered `about` window is placed (not at the top-left seed) only after
  // hydration + the mount-sync/centering pass — a reliable "ready" signal.
  await page.waitForFunction(() => {
    const el = document.querySelector('[data-window-id="about"]');
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.left > 50 && r.top > 20;
  });
}

function win(page: Page, id: string): Locator {
  return page.locator(`[data-window-id="${id}"]`);
}

/** Open a closed app by id (icon id === window id) and wait until it's placed. */
export async function openApp(page: Page, id: string) {
  await page.locator(`[data-icon-id="${id}"]`).dblclick();
  await win(page, id).waitFor({ state: 'visible' });
  await waitWindowStable(page, id);
  return winBox(page, id);
}

/**
 * Wait until a window is open, its spring-in transform has settled, it is placed
 * near-center (not the corner seed), AND its frame is stable across two
 * consecutive polls. Closed windows are already in the DOM with opacity 0 and
 * scale 0.9 at the near-center coordinates, so a position-only check can pass
 * before the open animation even starts; measuring then races the animation and
 * reports a bogus jump on grab.
 */
export async function waitWindowStable(page: Page, id: string) {
  await page.waitForFunction((wid) => {
    const el = document.querySelector<HTMLElement>(`[data-window-id="${wid}"]`);
    if (!el || el.hasAttribute('inert')) return false;
    const style = getComputedStyle(el);
    if (style.opacity !== '1' || style.transform !== 'none') return false;
    const r = el.getBoundingClientRect();
    if (r.left <= 50) return false;
    const key = `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)},${Math.round(r.height)}`;
    const store = ((window as unknown as { __winKeys?: Record<string, string> }).__winKeys ??= {});
    const stable = store[wid] === key;
    store[wid] = key;
    return stable;
  }, id);
}

/** Bounding box of a window (throws if missing). */
export async function winBox(page: Page, id: string) {
  const box = await win(page, id).boundingBox();
  expect(box, `window ${id} should have a box`).not.toBeNull();
  return box!;
}

/** Live inline left/top (the non-animated base position framer writes via motion values). */
export function stylePos(page: Page, id: string) {
  return page.evaluate((wid) => {
    const el = document.querySelector(`[data-window-id="${wid}"]`) as HTMLElement | null;
    return el ? { left: el.style.left, top: el.style.top } : null;
  }, id);
}

/** Resolved z-index of a window (for stacking assertions). */
export function zIndexOf(page: Page, id: string) {
  return page.evaluate((wid) => {
    const el = document.querySelector(`[data-window-id="${wid}"]`);
    return el ? parseInt(getComputedStyle(el).zIndex || '0', 10) : 0;
  }, id);
}

/** Titlebar drag-region box of a window. */
export async function titlebarBox(page: Page, id: string) {
  const box = await win(page, id).locator('.window-titlebar__drag').boundingBox();
  expect(box, `titlebar of ${id}`).not.toBeNull();
  return box!;
}
