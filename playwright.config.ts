import { defineConfig } from '@playwright/test';

const port = 43918;
const baseURL = `http://localhost:${port}`;

// End-to-end tests run against the real SSR'd app (Astro renders the desktop
// island server-side, then React hydrates) — the only setup that reproduces the
// framer-motion hydration freeze that parked newly-opened windows in the corner.
// jsdom and the no-SSR @vitest/browser suite cannot reproduce it. Run: `pnpm test:e2e`.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    // Keep Astro in the foreground so Playwright owns the server lifecycle.
    command: `pnpm dev --port ${port} --ignore-lock`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 60_000,
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
