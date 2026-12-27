import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// jsdom lacks ResizeObserver; components like the window center-layout hook
// construct one on mount. Provide a no-op so renders don't throw.
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Unmount React trees and reset jsdom between tests so component renders and
// body-class side effects (e.g. is-window-gesturing) don't leak across cases.
afterEach(() => {
  cleanup();
  document.body.className = '';
  localStorage.clear();
  document.documentElement.className = '';
  delete document.documentElement.dataset.themePreference;
});
