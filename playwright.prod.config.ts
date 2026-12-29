import { defineConfig } from '@playwright/test';
import baseConfig from './playwright.config.ts';

const port = 43919;
const baseURL = `http://localhost:${port}`;

// e2e against the PRODUCTION build (astro build + astro preview) — serves the
// statically-rendered SSR HTML the way GitHub Pages does, which is the closest
// reproduction of the framer-motion hydration behavior. Run via `pnpm test:e2e:prod`.
export default defineConfig({
  ...baseConfig,
  retries: 1,
  use: { ...baseConfig.use, baseURL },
  webServer: {
    command: `pnpm build && pnpm preview --port ${port} --ignore-lock`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
