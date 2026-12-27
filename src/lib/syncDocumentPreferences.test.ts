import { afterEach, describe, expect, it, vi } from 'vitest';
import { STORAGE } from './storage';
import { BOOT_INLINE_SCRIPT } from './syncDocumentPreferences';
import { MAX_WINDOW_TRANSPARENCY } from './windowTransparency';

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.style.removeProperty('--window-transparency');
});

function boot(prefersDark = false) {
  vi.stubGlobal('matchMedia', () => ({ matches: prefersDark }));
  new Function(BOOT_INLINE_SCRIPT)();
}

describe('BOOT_INLINE_SCRIPT', () => {
  it('defaults to system preference without a stored theme', () => {
    boot();
    expect(document.documentElement.dataset.themePreference).toBe('system');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('applies dark mode from storage', () => {
    localStorage.setItem(STORAGE.theme, 'dark');
    boot();
    expect(document.documentElement.dataset.themePreference).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('follows system dark when no explicit theme is stored', () => {
    boot(true);
    expect(document.documentElement.dataset.themePreference).toBe('system');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('applies a stored window transparency level', () => {
    localStorage.setItem(STORAGE.windowTransparency, '40');
    boot();
    expect(document.documentElement.style.getPropertyValue('--window-transparency')).toBe('40');
  });

  it('caps a stored level above the maximum', () => {
    localStorage.setItem(STORAGE.windowTransparency, '140');
    boot();
    expect(document.documentElement.style.getPropertyValue('--window-transparency')).toBe(
      String(MAX_WINDOW_TRANSPARENCY),
    );
  });

  it('treats the legacy off switch as a solid window', () => {
    localStorage.setItem(STORAGE.windowTransparency, 'false');
    boot();
    expect(document.documentElement.style.getPropertyValue('--window-transparency')).toBe('0');
  });
});
