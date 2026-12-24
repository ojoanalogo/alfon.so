import { describe, it, expect } from 'vitest';
import { fakeFileSize } from './fakeFileSize';

describe('fakeFileSize', () => {
  it('assigns stable, readable sizes to file ids', () => {
    for (const id of ['readme.md', 'photo.png', 'résumé.pdf', '']) {
      const size = fakeFileSize(id);
      expect(size).toMatch(/^\d+(\.\d+)? (B|KB|MB)$/);
      expect(fakeFileSize(id)).toBe(size);
    }
  });

  it('varies sizes across file ids', () => {
    const sizes = new Set(Array.from({ length: 20 }, (_, index) => fakeFileSize(`id-${index}`)));
    expect(sizes.size).toBeGreaterThan(1);
  });
});
