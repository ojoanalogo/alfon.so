import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import { WALLPAPER_ARTWORKS } from '@/config/wallpapers';
import type { DesktopAppProps } from '@/desktop/DesktopApp';
import type { WallpaperOption } from '@/desktop/types';
import { DESKTOP_ICON_URLS } from '@desktop/lib/desktopIcons';
import { sortMDByDate } from '../utils';
import { getPublishedPosts, prepareBlogPost } from './blog';
import { fetchGithubContributions, githubUsernameFromSocialLinks } from './githubContributions';

const MAX_POSTS = 10;

const wallpaperModules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/wallpapers/*.jpg',
  { eager: true },
);

/** Build-time data for the desktop island, shared by every page that renders it. */
export async function getDesktopProps(): Promise<DesktopAppProps> {
  const entries = sortMDByDate(await getPublishedPosts()).slice(0, MAX_POSTS);
  const posts = await Promise.all(entries.map((entry) => prepareBlogPost(entry)));
  const githubContributions = await fetchGithubContributions(githubUsernameFromSocialLinks());

  const wallpapers: WallpaperOption[] = await Promise.all(
    WALLPAPER_ARTWORKS.map(async (artwork) => {
      const mod = wallpaperModules[`../assets/wallpapers/${artwork.id}.jpg`];
      if (!mod) throw new Error(`Missing wallpaper image: src/assets/wallpapers/${artwork.id}.jpg`);
      const srcAsset = mod.default;
      // Cap at 2560 so a retina desktop stays sharp, and never enlarge a
      // smaller original (that only makes it look soft).
      const targetWidth = Math.min(srcAsset.width, 2560);
      const full = await getImage({
        src: srcAsset,
        width: targetWidth,
        format: 'webp',
        quality: 82,
      });
      // Picker tiles render ~110px wide, so 240px covers 2x screens.
      const thumb = await getImage({ src: srcAsset, width: 240, format: 'webp', quality: 75 });

      return {
        id: artwork.id,
        label: `${artwork.title} — ${artwork.artist}, ${artwork.year}`,
        src: full.src,
        thumbSrc: thumb.src,
        era: artwork.era,
      };
    }),
  );

  return { posts, wallpapers, desktopIconUrls: DESKTOP_ICON_URLS, githubContributions };
}
