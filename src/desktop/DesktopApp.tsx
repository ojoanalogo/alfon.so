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

interface DesktopAppProps {
  posts: BlogPostSummary[];
  wallpapers: WallpaperOption[];
  desktopIconUrls: DesktopIconUrls;
  githubContributions: GithubContributions | null;
}

export default function DesktopApp({
  posts,
  wallpapers,
  desktopIconUrls,
  githubContributions,
}: DesktopAppProps) {
  const viewport = useViewportSize();
  const { apps, defs } = useDesktopApps(posts);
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
