import { describe, expect, it } from 'vitest';
import { DEFAULT_DESKTOP_PATTERN_ID, DESKTOP_PATTERNS } from './desktopPatterns';

describe('DESKTOP_PATTERNS', () => {
  it('lists cuadrícula/grid first and uses it as the default id', () => {
    expect(DEFAULT_DESKTOP_PATTERN_ID).toBe('grid');
    expect(DESKTOP_PATTERNS[0]?.id).toBe('grid');
    expect(DESKTOP_PATTERNS[0]?.label).toBe('Cuadrícula');
  });

  it('encodes SVG data URIs once (no double-encoded hash)', () => {
    for (const pattern of DESKTOP_PATTERNS) {
      expect(pattern.backgroundImage).not.toContain('%2523');
      expect(pattern.backgroundImage).toContain('width%3D%22');
    }
  });

  it('embeds stroke/fill colors with a single-encoded hash', () => {
    for (const pattern of DESKTOP_PATTERNS.filter((entry) => entry.id !== 'noise')) {
      expect(pattern.backgroundImage).toContain('%2371717a');
    }
  });

  it('keeps noise filter references single-encoded', () => {
    const noise = DESKTOP_PATTERNS.find((entry) => entry.id === 'noise');
    expect(noise?.backgroundImage).toContain('url(%23n)');
    expect(noise?.backgroundImage).not.toContain('url(%2523n)');
  });

  it('includes every pattern id', () => {
    expect(DESKTOP_PATTERNS.map((pattern) => pattern.id)).toEqual([
      'grid',
      'crosshatch',
      'noise',
      'dots',
      'diagonal',
    ]);
  });
});
