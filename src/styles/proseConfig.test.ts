import { it, expect } from 'vitest';
import { PROSE_CLASS_BASE, PROSE_CLASS_RESPONSIVE } from './proseConfig';

it('adds responsive prose sizing only for standalone pages', () => {
  expect(PROSE_CLASS_BASE.split(' ')).toContain('prose-base');
  expect(PROSE_CLASS_BASE).not.toMatch(/\bmd:prose/);
  expect(PROSE_CLASS_RESPONSIVE.split(' ')).toEqual(
    expect.arrayContaining(['prose-base', 'md:prose-lg', 'md:prose-h2:text-2xl']),
  );
});
