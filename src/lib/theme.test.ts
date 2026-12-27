import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyThemePreference,
  applyThemeToDocument,
  attachSystemThemeListener,
  bootstrapThemeUi,
  getEffectiveTheme,
  getThemePreference,
  setupThemeDropdowns,
  syncThemeFromPreference,
  THEME_CHANGE,
  updateThemeDropdowns,
} from './theme';
import { STORAGE } from './storage';

/**
 * jsdom does not implement window.matchMedia. Install a controllable stub that
 * lets a test pick whether the OS prefers dark, and capture registered
 * `change` listeners so we can simulate a system theme switch.
 */
function stubMatchMedia(prefersDark: boolean) {
  const listeners = new Set<(e: MediaQueryListEvent) => void>();
  const mql = {
    matches: prefersDark,
    media: '(prefers-color-scheme: dark)',
    addEventListener: vi.fn((_: string, cb: (e: MediaQueryListEvent) => void) => {
      listeners.add(cb);
    }),
  };
  // @ts-expect-error – jsdom window has no matchMedia by default.
  window.matchMedia = () => mql;
  return {
    setMatches(value: boolean) {
      mql.matches = value;
    },
    fireChange() {
      for (const cb of listeners) cb({ matches: mql.matches } as MediaQueryListEvent);
    },
  };
}

beforeEach(() => {
  // Default: OS prefers light unless a test overrides.
  stubMatchMedia(false);
});

afterEach(() => {
  // @ts-expect-error – remove our stub so it can't leak.
  delete window.matchMedia;
  document.body.innerHTML = '';
});

describe('getThemePreference', () => {
  it('returns system when nothing is stored', () => {
    expect(getThemePreference()).toBe('system');
  });

  it('returns the stored light preference', () => {
    localStorage.setItem(STORAGE.theme, 'light');
    expect(getThemePreference()).toBe('light');
  });

  it('returns the stored dark preference', () => {
    localStorage.setItem(STORAGE.theme, 'dark');
    expect(getThemePreference()).toBe('dark');
  });

  it('falls back to system for an invalid stored value', () => {
    localStorage.setItem(STORAGE.theme, 'neon');
    expect(getThemePreference()).toBe('system');
  });

  it('falls back to system when localStorage throws (private mode)', () => {
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('private mode');
    });
    expect(getThemePreference()).toBe('system');
    spy.mockRestore();
  });
});

describe('getEffectiveTheme', () => {
  it('returns the explicit light preference regardless of OS', () => {
    stubMatchMedia(true);
    localStorage.setItem(STORAGE.theme, 'light');
    expect(getEffectiveTheme()).toBe('light');
  });

  it('returns the explicit dark preference regardless of OS', () => {
    stubMatchMedia(false);
    localStorage.setItem(STORAGE.theme, 'dark');
    expect(getEffectiveTheme()).toBe('dark');
  });

  it('follows OS dark when preference is system', () => {
    stubMatchMedia(true);
    expect(getEffectiveTheme()).toBe('dark');
  });

  it('follows OS light when preference is system', () => {
    stubMatchMedia(false);
    expect(getEffectiveTheme()).toBe('light');
  });
});

describe('applyThemeToDocument', () => {
  it('adds the dark class for dark', () => {
    applyThemeToDocument('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('removes the dark class for light', () => {
    document.documentElement.classList.add('dark');
    applyThemeToDocument('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});

describe('applyThemePreference', () => {
  it('removes storage and follows OS when set to system', () => {
    localStorage.setItem(STORAGE.theme, 'dark');
    stubMatchMedia(false);
    applyThemePreference('system');
    expect(localStorage.getItem(STORAGE.theme)).toBeNull();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.dataset.themePreference).toBe('system');
  });

  it('persists dark and applies the dark class', () => {
    applyThemePreference('dark');
    expect(localStorage.getItem(STORAGE.theme)).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dataset.themePreference).toBe('dark');
  });

  it('persists light and removes the dark class', () => {
    document.documentElement.classList.add('dark');
    applyThemePreference('light');
    expect(localStorage.getItem(STORAGE.theme)).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.dataset.themePreference).toBe('light');
  });

  it('system preference under OS-dark applies the dark class', () => {
    stubMatchMedia(true);
    applyThemePreference('system');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dataset.themePreference).toBe('system');
  });

  it('dispatches a theme-change event', () => {
    const handler = vi.fn();
    window.addEventListener(THEME_CHANGE, handler);
    applyThemePreference('dark');
    expect(handler).toHaveBeenCalledTimes(1);
    window.removeEventListener(THEME_CHANGE, handler);
  });

  it('swallows localStorage write errors (private mode)', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('private mode');
    });
    expect(() => applyThemePreference('dark')).not.toThrow();
    // Document side effects still happen even when persistence fails.
    expect(document.documentElement.dataset.themePreference).toBe('dark');
    spy.mockRestore();
  });
});

describe('syncThemeFromPreference', () => {
  it('applies document state and preference attribute without writing storage', () => {
    stubMatchMedia(true);
    syncThemeFromPreference();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dataset.themePreference).toBe('system');
    expect(localStorage.getItem(STORAGE.theme)).toBeNull();
  });

  it('dispatches a theme-change event', () => {
    const handler = vi.fn();
    window.addEventListener(THEME_CHANGE, handler);
    syncThemeFromPreference();
    expect(handler).toHaveBeenCalledTimes(1);
    window.removeEventListener(THEME_CHANGE, handler);
  });
});

describe('attachSystemThemeListener', () => {
  it('updates document when OS changes and preference is system', () => {
    const sys = stubMatchMedia(false);
    attachSystemThemeListener();

    sys.setMatches(true);
    sys.fireChange();

    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('ignores OS changes when the preference is an explicit override', () => {
    const sys = stubMatchMedia(false);
    localStorage.setItem(STORAGE.theme, 'light');
    const handler = vi.fn();
    window.addEventListener(THEME_CHANGE, handler);
    attachSystemThemeListener();

    sys.setMatches(true);
    sys.fireChange();

    expect(handler).not.toHaveBeenCalled();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    window.removeEventListener(THEME_CHANGE, handler);
  });

  it('dispatches a theme-change event on a system OS change', () => {
    const sys = stubMatchMedia(false);
    const handler = vi.fn();
    window.addEventListener(THEME_CHANGE, handler);
    attachSystemThemeListener();

    sys.setMatches(true);
    sys.fireChange();

    expect(handler).toHaveBeenCalledTimes(1);
    window.removeEventListener(THEME_CHANGE, handler);
  });
});

describe('updateThemeDropdowns', () => {
  function buildDropdown() {
    const root = document.createElement('div');
    root.setAttribute('data-theme-dropdown', '');
    const auto = document.createElement('span');
    auto.className = 'auto-icon';
    const sun = document.createElement('span');
    sun.className = 'sun-icon';
    const moon = document.createElement('span');
    moon.className = 'moon-icon';
    root.append(auto, sun, moon);
    document.body.appendChild(root);
    return { auto, sun, moon };
  }

  it('shows the auto icon and hides sun/moon when following system', () => {
    const icons = buildDropdown();
    document.documentElement.dataset.themePreference = 'system';
    updateThemeDropdowns();
    expect(icons.auto.classList.contains('hidden')).toBe(false);
    expect(icons.sun.classList.contains('hidden')).toBe(true);
    expect(icons.moon.classList.contains('hidden')).toBe(true);
  });

  it('shows the sun icon for explicit light', () => {
    const icons = buildDropdown();
    document.documentElement.dataset.themePreference = 'light';
    document.documentElement.classList.remove('dark');
    updateThemeDropdowns();
    expect(icons.auto.classList.contains('hidden')).toBe(true);
    expect(icons.sun.classList.contains('hidden')).toBe(false);
    expect(icons.moon.classList.contains('hidden')).toBe(true);
  });

  it('shows the moon icon for explicit dark', () => {
    const icons = buildDropdown();
    document.documentElement.dataset.themePreference = 'dark';
    document.documentElement.classList.add('dark');
    updateThemeDropdowns();
    expect(icons.auto.classList.contains('hidden')).toBe(true);
    expect(icons.sun.classList.contains('hidden')).toBe(true);
    expect(icons.moon.classList.contains('hidden')).toBe(false);
  });

  it('defaults to system when the preference dataset is absent', () => {
    const icons = buildDropdown();
    delete document.documentElement.dataset.themePreference;
    updateThemeDropdowns();
    expect(icons.auto.classList.contains('hidden')).toBe(false);
  });
});

describe('setupThemeDropdowns', () => {
  function buildDropdown() {
    const root = document.createElement('div');
    root.setAttribute('data-theme-dropdown', '');

    const trigger = document.createElement('button');
    trigger.className = 'theme-dropdown-trigger';
    trigger.setAttribute('aria-expanded', 'false');

    const menu = document.createElement('ul');
    menu.className = 'theme-dropdown-menu hidden';

    for (const value of ['system', 'light', 'dark'] as const) {
      const option = document.createElement('button');
      option.className = 'theme-dropdown-option';
      option.dataset.themeValue = value;
      menu.appendChild(option);
    }

    root.append(trigger, menu);
    document.body.appendChild(root);
    return { root, trigger, menu };
  }

  it('binds option clicks that set preference and marks the dropdown bound', () => {
    const { root } = buildDropdown();
    localStorage.setItem(STORAGE.theme, 'light');
    setupThemeDropdowns();
    expect(root.getAttribute('data-theme-bound')).toBe('true');

    const darkOption = root.querySelector<HTMLButtonElement>('[data-theme-value="dark"]')!;
    darkOption.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(localStorage.getItem(STORAGE.theme)).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('does not double-bind an already-bound dropdown', () => {
    const { root } = buildDropdown();
    root.setAttribute('data-theme-bound', 'true');
    localStorage.setItem(STORAGE.theme, 'light');
    setupThemeDropdowns();

    const darkOption = root.querySelector<HTMLButtonElement>('[data-theme-value="dark"]')!;
    darkOption.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(localStorage.getItem(STORAGE.theme)).toBe('light');
  });
});

describe('bootstrapThemeUi', () => {
  it('bootstrapThemeUi syncs document state and binds dropdowns', () => {
    stubMatchMedia(true);
    const dropdown = document.createElement('div');
    dropdown.setAttribute('data-theme-dropdown', '');
    const trigger = document.createElement('button');
    trigger.className = 'theme-dropdown-trigger';
    const menu = document.createElement('ul');
    menu.className = 'theme-dropdown-menu hidden';
    dropdown.append(trigger, menu);
    document.body.appendChild(dropdown);

    bootstrapThemeUi();

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dataset.themePreference).toBe('system');
    expect(dropdown.getAttribute('data-theme-bound')).toBe('true');
  });
});
