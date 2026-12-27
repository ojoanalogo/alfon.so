export type ThemeMode = 'light' | 'dark';
export type ThemePreference = ThemeMode | 'system';

import { readStorageItem, removeStorageItem, STORAGE_KEYS, writeStorageItem } from './storage';

export const THEME_CHANGE = 'theme-change';

/** Absent or invalid localStorage → follow OS light/dark. */
const DEFAULT_THEME_PREFERENCE: ThemePreference = 'system';

export function getThemePreference(): ThemePreference {
  const stored = readStorageItem(STORAGE_KEYS.theme);
  if (stored === 'light' || stored === 'dark') return stored;
  return DEFAULT_THEME_PREFERENCE;
}

export function getEffectiveTheme(): ThemeMode {
  const preference = getThemePreference();
  if (preference !== 'system') return preference;
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyThemeToDocument(theme: ThemeMode) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

function syncThemePreferenceAttribute(preference: ThemePreference) {
  document.documentElement.dataset.themePreference = preference;
}

function dispatchThemeChange() {
  window.dispatchEvent(new CustomEvent(THEME_CHANGE));
}

export function applyThemePreference(preference: ThemePreference) {
  if (preference === 'system') {
    removeStorageItem(STORAGE_KEYS.theme);
  } else {
    writeStorageItem(STORAGE_KEYS.theme, preference);
  }

  applyThemeToDocument(getEffectiveTheme());
  syncThemePreferenceAttribute(preference);
  dispatchThemeChange();
}

export function syncThemeFromPreference() {
  applyThemeToDocument(getEffectiveTheme());
  syncThemePreferenceAttribute(getThemePreference());
  dispatchThemeChange();
}

export function attachSystemThemeListener() {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const handler = () => {
    if (getThemePreference() !== 'system') return;
    applyThemeToDocument(getEffectiveTheme());
    dispatchThemeChange();
  };

  media.addEventListener('change', handler);
}

let themeRuntimeInitialized = false;

/** One global listener: OS theme changes while preference is `system`. */
export function ensureThemeRuntime() {
  if (themeRuntimeInitialized || typeof window === 'undefined') return;
  themeRuntimeInitialized = true;

  attachSystemThemeListener();
  window.addEventListener(THEME_CHANGE, updateThemeDropdowns);
}

export function updateThemeDropdowns() {
  const preference = document.documentElement.dataset.themePreference ?? 'system';
  const isDark = document.documentElement.classList.contains('dark');
  const followSystem = preference === 'system';

  document.querySelectorAll('[data-theme-dropdown]').forEach((dropdown) => {
    dropdown.querySelectorAll('.auto-icon').forEach((icon) => {
      icon.classList.toggle('hidden', !followSystem);
    });
    dropdown.querySelectorAll('.sun-icon').forEach((icon) => {
      icon.classList.toggle('hidden', followSystem || isDark);
    });
    dropdown.querySelectorAll('.moon-icon').forEach((icon) => {
      icon.classList.toggle('hidden', followSystem || !isDark);
    });

    dropdown.querySelectorAll<HTMLButtonElement>('.theme-dropdown-option').forEach((option) => {
      const selected = option.dataset.themeValue === preference;
      option.setAttribute('aria-selected', String(selected));
      option.classList.toggle('font-semibold', selected);
    });
  });
}

function closeThemeDropdowns() {
  document
    .querySelectorAll('[data-theme-dropdown][data-theme-bound="true"]')
    .forEach((dropdown) => {
      const trigger = dropdown.querySelector<HTMLButtonElement>('.theme-dropdown-trigger');
      const menu = dropdown.querySelector('.theme-dropdown-menu');
      trigger?.setAttribute('aria-expanded', 'false');
      menu?.classList.add('hidden');
    });
}

let themeDropdownDocumentListenerAttached = false;

/** Astro header dropdown only — React taskbar uses ThemeContext.onClick. */
export function setupThemeDropdowns() {
  document.querySelectorAll('[data-theme-dropdown]').forEach((dropdown) => {
    if (dropdown.getAttribute('data-theme-bound') === 'true') return;
    dropdown.setAttribute('data-theme-bound', 'true');

    const trigger = dropdown.querySelector<HTMLButtonElement>('.theme-dropdown-trigger');
    const menu = dropdown.querySelector('.theme-dropdown-menu');
    if (!trigger || !menu) return;

    trigger.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      closeThemeDropdowns();
      trigger.setAttribute('aria-expanded', String(!isOpen));
      menu.classList.toggle('hidden', isOpen);
    });

    menu.querySelectorAll<HTMLButtonElement>('.theme-dropdown-option').forEach((option) => {
      option.addEventListener('click', () => {
        const value = option.dataset.themeValue;
        if (value === 'light' || value === 'dark' || value === 'system') {
          applyThemePreference(value);
        }
        trigger.setAttribute('aria-expanded', 'false');
        menu.classList.add('hidden');
      });
    });
  });

  if (!themeDropdownDocumentListenerAttached) {
    themeDropdownDocumentListenerAttached = true;
    document.addEventListener('click', () => closeThemeDropdowns());
  }

  updateThemeDropdowns();
}

export function bootstrapThemeUi() {
  ensureThemeRuntime();
  syncThemeFromPreference();
  setupThemeDropdowns();
}
