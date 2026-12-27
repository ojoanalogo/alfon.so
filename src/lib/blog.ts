import type { CollectionEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import { marked } from 'marked';
import readingTime from 'reading-time';
import { getCollection } from 'astro:content';
import type { BlogPostSummary } from '@/desktop/types';
import { formatReadingTime } from '@/config/postFormatting';

/**
 * Published posts only. Drafts (`published: false` in frontmatter) are hidden
 * in production builds but stay visible in `astro dev` so they can be authored.
 * Single source for every blog call site so the index, static post pages, and
 * the desktop never disagree on what is live.
 */
export async function getPublishedPosts(): Promise<CollectionEntry<'blog'>[]> {
  return getCollection('blog', (entry) => import.meta.env.DEV || entry.data.published !== false);
}

export async function prepareBlogPost(entry: CollectionEntry<'blog'>): Promise<BlogPostSummary> {
  const rendered = entry.rendered?.html;
  if (!rendered && import.meta.env.DEV) {
    console.warn(`[blog] No prerendered HTML for "${entry.id}"; falling back to marked.parse.`);
  }
  const html = rendered ?? (await marked.parse(entry.body ?? ''));

  let heroImageSrc: string | undefined;
  if (entry.data.heroImage) {
    const image = await getImage({ src: entry.data.heroImage, width: 1200 });
    heroImageSrc = image.src;
  }

  const stats = readingTime(entry.body ?? '');

  return {
    title: entry.data.title,
    slug: entry.id,
    publishDate: entry.data.publishDate.toISOString(),
    description: entry.data.description,
    readingTime: formatReadingTime(stats.minutes),
    tags: entry.data.tags ?? [],
    heroImageSrc,
    html,
  };
}
