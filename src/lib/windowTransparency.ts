import { readStorageItem, removeStorageItem, STORAGE_KEYS, writeStorageItem } from './storage';

/**
 * Slider level, 0–100. CSS scales it so 100 is 30% real transparency
 * (`--window-glass` in global.css). The default 80 is 24%, the original look.
 */
export const DEFAULT_WINDOW_TRANSPARENCY = 80;
export const MIN_WINDOW_TRANSPARENCY = 0;
export const MAX_WINDOW_TRANSPARENCY = 100;

function clampWindowTransparency(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_WINDOW_TRANSPARENCY;
  return Math.min(MAX_WINDOW_TRANSPARENCY, Math.max(MIN_WINDOW_TRANSPARENCY, Math.round(value)));
}

/** Reads the stored level. Legacy `false` is solid; legacy `true` and empty use the default. */
export function getWindowTransparency(): number {
  const stored = readStorageItem(STORAGE_KEYS.windowTransparency);
  if (stored === 'false') return MIN_WINDOW_TRANSPARENCY;
  if (stored == null || stored === 'true') return DEFAULT_WINDOW_TRANSPARENCY;
  return clampWindowTransparency(Number(stored));
}

export function applyWindowTransparencyToDocument(level: number) {
  if (level === DEFAULT_WINDOW_TRANSPARENCY) {
    document.documentElement.style.removeProperty('--window-transparency');
  } else {
    document.documentElement.style.setProperty('--window-transparency', String(level));
  }
}

export function setWindowTransparency(level: number) {
  const next = clampWindowTransparency(level);
  if (next === DEFAULT_WINDOW_TRANSPARENCY) {
    removeStorageItem(STORAGE_KEYS.windowTransparency);
  } else {
    writeStorageItem(STORAGE_KEYS.windowTransparency, String(next));
  }

  applyWindowTransparencyToDocument(next);
}

export function syncWindowTransparencyFromStorage() {
  applyWindowTransparencyToDocument(getWindowTransparency());
}
