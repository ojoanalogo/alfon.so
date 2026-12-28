import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatReadingTime, postDateFormatter, postLongDateFormatter } from './postFormatting';

describe('postFormatting', () => {
  it('formats post dates with a short es-MX month', () => {
    expect(postDateFormatter.format(new Date(Date.UTC(2024, 8, 5)))).toBe('5 sep 2024');
  });

  it('formats long post dates with the full es-MX month', () => {
    expect(postLongDateFormatter.format(new Date(Date.UTC(2024, 8, 5)))).toBe(
      '5 de septiembre de 2024',
    );
  });

  describe('formatReadingTime', () => {
    it('formats reading time in Spanish', () => {
      expect(formatReadingTime(1)).toBe('1 min de lectura');
      expect(formatReadingTime(2.1)).toBe('3 min de lectura');
    });

    it('uses one minute as the minimum display value', () => {
      expect(formatReadingTime(0.2)).toBe('1 min de lectura');
    });
  });
});

describe('post dates', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('keeps the frontmatter day for visitors west of UTC', async () => {
    vi.stubEnv('TZ', 'America/Mexico_City');
    vi.resetModules();
    const { postDateFormatter, postLongDateFormatter } = await import('./postFormatting');
    const date = new Date('2023-07-29');
    expect(date.getDate()).toBe(28);
    expect(postDateFormatter.format(date)).toContain('29');
    expect(postLongDateFormatter.format(date)).toBe('29 de julio de 2023');
  });
});
