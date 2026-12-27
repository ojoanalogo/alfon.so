import { describe, it, expect } from 'vitest';
import type { CollectionEntry } from 'astro:content';
import { sortMDByDate } from './index';

type BlogEntry = CollectionEntry<'blog'>;

/** Build a minimal blog entry with just the field sortMDByDate reads. */
function entry(publishDate: string | Date): BlogEntry {
  return { data: { publishDate } } as unknown as BlogEntry;
}

/** Extract the publishDate values in order for easy assertions. */
function dates(posts: BlogEntry[]): Array<string | Date> {
  return posts.map((p) => p.data.publishDate);
}

describe('sortMDByDate', () => {
  it('sorts entries by publishDate descending (newest first)', () => {
    const posts = [
      entry('2024-01-01T00:00:00.000Z'),
      entry('2024-03-01T00:00:00.000Z'),
      entry('2024-02-01T00:00:00.000Z'),
    ];

    const result = sortMDByDate(posts);

    expect(dates(result)).toEqual([
      '2024-03-01T00:00:00.000Z',
      '2024-02-01T00:00:00.000Z',
      '2024-01-01T00:00:00.000Z',
    ]);
  });

  it('returns a new sorted array without mutating the input', () => {
    const posts = [entry('2024-01-01T00:00:00.000Z'), entry('2024-05-01T00:00:00.000Z')];

    const result = sortMDByDate(posts);

    expect(result).not.toBe(posts);
    expect(dates(posts)).toEqual(['2024-01-01T00:00:00.000Z', '2024-05-01T00:00:00.000Z']);
    expect(dates(result)).toEqual(['2024-05-01T00:00:00.000Z', '2024-01-01T00:00:00.000Z']);
  });

  it('accepts Date objects as publishDate values', () => {
    const older = new Date('2020-01-01T00:00:00.000Z');
    const newer = new Date('2023-01-01T00:00:00.000Z');
    const posts = [entry(older), entry(newer)];

    const result = sortMDByDate(posts);

    expect(dates(result)).toEqual([newer, older]);
  });

  it('orders by full timestamp, not just calendar date', () => {
    const posts = [
      entry('2024-01-01T08:00:00.000Z'),
      entry('2024-01-01T20:00:00.000Z'),
      entry('2024-01-01T12:00:00.000Z'),
    ];

    const result = sortMDByDate(posts);

    expect(dates(result)).toEqual([
      '2024-01-01T20:00:00.000Z',
      '2024-01-01T12:00:00.000Z',
      '2024-01-01T08:00:00.000Z',
    ]);
  });
});
