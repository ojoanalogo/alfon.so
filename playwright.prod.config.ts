import { defineConfig } from '@playwright/test';

const port = 43919;
const baseURL = `http://localhost:${port}`;

// e2e against the PRODUCTION build (astro build + astro preview) — serves the
// statically-rendered SSR HTML the way GitHub Pages does, which is the closest
// reproduction of the framer-motion hydration behavior. Run via `pnpm test:e2e:prod`.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  retries: 1,
  reporter: 'list',
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: `pnpm build && pnpm preview --port ${port} --ignore-lock`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
