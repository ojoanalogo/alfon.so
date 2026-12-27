import { describe, it, expect } from 'vitest';
import { formatReadingTime, postDateFormatter, postLongDateFormatter } from './postFormatting';

describe('postFormatting', () => {
  it('formats post dates with a short es-MX month', () => {
    expect(postDateFormatter.format(new Date(2024, 8, 5))).toBe('5 sep 2024');
  });

  it('formats long post dates with the full es-MX month', () => {
    expect(postLongDateFormatter.format(new Date(2024, 8, 5))).toBe('5 de septiembre de 2024');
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
