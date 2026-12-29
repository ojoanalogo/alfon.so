import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('astro:content', () => ({
  getCollection: vi.fn(),
  render: vi.fn(),
}));

vi.mock('astro:assets', () => ({
  getImage: vi.fn(async () => ({ src: '/optimized.jpg' })),
}));

import { createComponent, render as renderTemplate } from 'astro/runtime/server/index.js';
import { getCollection, render } from 'astro:content';
import { getImage } from 'astro:assets';
import { getPublishedPosts, prepareBlogPost } from './blog';

type Entry = { id: string; data: { published?: boolean; publishDate: string }; body: string };

const ENTRIES: Entry[] = [
  { id: 'published', data: { published: true, publishDate: '2024-01-01' }, body: '' },
  { id: 'draft', data: { published: false, publishDate: '2024-02-01' }, body: '' },
  { id: 'unset', data: { publishDate: '2024-03-01' }, body: '' },
];

beforeEach(() => {
  // Emulate Astro's getCollection(collection, filter) contract.
  vi.mocked(getCollection).mockImplementation((async (
    _c: string,
    filter?: (e: Entry) => boolean,
  ) => (filter ? ENTRIES.filter(filter) : ENTRIES)) as never);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe('getPublishedPosts', () => {
  it('keeps every post in dev so drafts stay authorable', async () => {
    vi.stubEnv('DEV', true);
    const ids = (await getPublishedPosts()).map((p) => p.id);
    expect(ids).toEqual(['published', 'draft', 'unset']);
  });

  it('excludes only published:false posts in production', async () => {
    vi.stubEnv('DEV', false);
    const ids = (await getPublishedPosts()).map((p) => p.id);
    expect(ids).toContain('published');
    expect(ids).toContain('unset'); // undefined published is treated as live
    expect(ids).not.toContain('draft');
  });
});

describe('prepareBlogPost', () => {
  beforeEach(() => {
    const Content = createComponent(() => renderTemplate`<p>rendered post</p>`);
    vi.mocked(render).mockResolvedValue({ Content } as never);
  });

  type BlogEntry = Parameters<typeof prepareBlogPost>[0];

  function makeEntry(data: Record<string, unknown> = {}, body = '# Hello\n\nbody text'): BlogEntry {
    return {
      id: 'my-post',
      body,
      data: {
        title: 'My Post',
        publishDate: new Date('2024-05-01'),
        description: 'desc',
        tags: ['a'],
        ...data,
      },
    } as unknown as BlogEntry;
  }

  it('uses the rendered post, not the stored HTML or the source', async () => {
    const entry = makeEntry({}, 'export const x = 3;');
    entry.rendered = { html: '<img __ASTRO_IMAGE_="{}">' };
    const post = await prepareBlogPost(entry);
    expect(render).toHaveBeenCalledWith(entry);
    expect(post.html).toBe('<p>rendered post</p>');
  });

  it('maps frontmatter and reading time into the summary', async () => {
    const post = await prepareBlogPost(makeEntry());
    expect(post.title).toBe('My Post');
    expect(post.slug).toBe('my-post');
    expect(post.publishDate).toBe(new Date('2024-05-01').toISOString());
    expect(post.description).toBe('desc');
    expect(post.tags).toEqual(['a']);
    expect(post.readingTime).toBeTruthy();
    expect(post.heroImageSrc).toBeUndefined();
  });

  it('defaults tags to an empty array when frontmatter omits them', async () => {
    const post = await prepareBlogPost(makeEntry({ tags: undefined }));
    expect(post.tags).toEqual([]);
  });

  it('optimizes the hero image at 1200px wide', async () => {
    const heroImage = { src: '/hero.jpg' };
    const post = await prepareBlogPost(makeEntry({ heroImage }));
    expect(getImage).toHaveBeenCalledWith({ src: heroImage, width: 1200 });
    expect(post.heroImageSrc).toBe('/optimized.jpg');
  });
});
