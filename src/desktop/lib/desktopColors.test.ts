import { describe, it, expect } from 'vitest';
import { resolveDesktopColorValue } from './desktopColors';

describe('resolveDesktopColorValue', () => {
  it('maps the "default" option to the background token', () => {
    expect(resolveDesktopColorValue('default')).toBe('var(--color-background)');
  });

  it('returns the literal hex for a known color', () => {
    expect(resolveDesktopColorValue('blue')).toBe('#60a5fa');
    expect(resolveDesktopColorValue('red')).toBe('#f87171');
  });

  it('falls back to the background token for an unknown id', () => {
    expect(resolveDesktopColorValue('does-not-exist')).toBe('var(--color-background)');
  });
});
