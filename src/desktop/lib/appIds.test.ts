import { describe, it, expect } from 'vitest';
import { postWindowId } from './appIds';

describe('postWindowId', () => {
  it('prefixes the slug with the post window prefix', () => {
    expect(postWindowId('my-slug')).toBe('post:my-slug');
  });
});
