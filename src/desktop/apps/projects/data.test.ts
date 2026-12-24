import { describe, it, expect } from 'vitest';
import { PROJECTS } from './data';

describe('PROJECTS', () => {
  it('has at least one project', () => {
    expect(PROJECTS.length).toBeGreaterThan(0);
  });

  it('has non-empty titles, descriptions, and provided icons', () => {
    for (const p of PROJECTS) {
      expect(p.title.trim().length).toBeGreaterThan(0);
      expect(p.description.trim().length).toBeGreaterThan(0);
      if (p.icon !== undefined) {
        expect(p.icon.length).toBeGreaterThan(0);
      }
    }
  });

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
