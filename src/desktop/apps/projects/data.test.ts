import { describe, it, expect } from 'vitest';
import { PROJECTS } from './data';

describe('PROJECTS', () => {
  it('non-empty links are well-formed http(s) URLs', () => {
    for (const p of PROJECTS) {
      if (p.link === '') continue;
      expect(p.link).toMatch(/^https?:\/\//);
      expect(() => new URL(p.link)).not.toThrow();
    }
  });

  it('has unique titles', () => {
    const titles = PROJECTS.map((p) => p.title);
    expect(new Set(titles).size).toBe(titles.length);
  });
});
