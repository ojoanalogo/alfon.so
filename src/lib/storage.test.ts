import { describe, it, expect } from 'vitest';
import {
  readStorageItem,
  removeStorageItem,
  STORAGE,
  STORAGE_KEYS,
  writeStorageItem,
} from './storage';

describe('storage', () => {
  it('reads and writes prefixed values', () => {
    writeStorageItem(STORAGE_KEYS.theme, 'dark');
    expect(readStorageItem(STORAGE_KEYS.theme)).toBe('dark');
    expect(localStorage.getItem(STORAGE.theme)).toBe('dark');
  });

  it('ignores unprefixed legacy keys', () => {
    localStorage.setItem(STORAGE_KEYS.theme, 'light');
    expect(readStorageItem(STORAGE_KEYS.theme)).toBeNull();
  });

  it('removeStorageItem clears prefixed key', () => {
    writeStorageItem(STORAGE_KEYS.theme, 'dark');
    removeStorageItem(STORAGE_KEYS.theme);
    expect(readStorageItem(STORAGE_KEYS.theme)).toBeNull();
  });
});
