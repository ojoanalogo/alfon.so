import type { CollectionEntry } from 'astro:content';
import mdxRenderer from '@astrojs/mdx/server.js';
import reactRenderer from '@astrojs/react/server.js';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { getImage } from 'astro:assets';
import readingTime from 'reading-time';
import { getCollection, render } from 'astro:content';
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
  // Render like the static post page does: `entry.rendered` has unresolved image
  // placeholders and does not exist for MDX.
  const { Content } = await render(entry);
  const container = await AstroContainer.create();
  // MDX first: the React renderer would otherwise try to render MDX itself.
  container.addServerRenderer({ renderer: mdxRenderer });
  container.addServerRenderer({ renderer: reactRenderer });
  const html = await container.renderToString(Content);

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
