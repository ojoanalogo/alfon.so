import type { DesktopIconUrls } from '@desktop/lib/desktopIcons';
import type { GithubContributions } from '@/lib/githubContributions';
import { useViewportSize } from './lib/useViewportSize';
import { useDesktopApps } from './state/useDesktopApps';
import { WallpaperProvider } from './state/WallpaperContext';
import { ThemeProvider } from './state/ThemeContext';
import { IconPackProvider } from './state/IconPackContext';
import { WindowTransparencyProvider } from './state/WindowTransparencyContext';
import { GithubContributionsProvider } from './apps/about/contributionsContext';
import DesktopShell from './DesktopShell';
import type { BlogPostSummary, WallpaperOption } from './types';

export interface DesktopAppProps {
  posts: BlogPostSummary[];
  wallpapers: WallpaperOption[];
  desktopIconUrls: DesktopIconUrls;
  githubContributions: GithubContributions | null;
  /** The page is the 404: open its window instead of the default ones. */
  notFound?: boolean;
}

export default function DesktopApp({
  posts,
  wallpapers,
  desktopIconUrls,
  githubContributions,
  notFound,
}: DesktopAppProps) {
  const viewport = useViewportSize();
  const { apps, defs } = useDesktopApps(posts, notFound);
  return (
    <ThemeProvider>
      <WindowTransparencyProvider>
        <IconPackProvider classicUrls={desktopIconUrls}>
          <WallpaperProvider wallpapers={wallpapers}>
            <GithubContributionsProvider value={githubContributions}>
              <DesktopShell apps={apps} defs={defs} posts={posts} viewport={viewport} />
            </GithubContributionsProvider>
          </WallpaperProvider>
        </IconPackProvider>
      </WindowTransparencyProvider>
    </ThemeProvider>
  );
}
