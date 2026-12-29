import { useEffect, useMemo, useState } from 'react';
import { CORE_APPS, createPostApps, loadGameApps, notFoundApp } from '../apps/registry';
import { appToWindowDef } from '../apps/appToWindowDef';
import type { AppDefinition } from '@desktop/wrappers';
import type { BlogPostSummary, WindowDef } from '../types';

export function useDesktopApps(
  posts: BlogPostSummary[],
  /** On the 404 page: add the 404 window and open it instead of the default ones. */
  notFound = false,
): {
  apps: AppDefinition[];
  defs: WindowDef[];
} {
  const [gameApps, setGameApps] = useState<AppDefinition[]>([]);

  useEffect(() => {
    let cancelled = false;
    void loadGameApps().then((loaded) => {
      if (!cancelled) {
        setGameApps(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const apps = useMemo<AppDefinition[]>(() => {
    const filtered = CORE_APPS.filter((app) => app.availableWhen?.({ posts }) ?? true);
    return [...filtered, ...gameApps, ...createPostApps(posts), ...(notFound ? [notFoundApp] : [])];
  }, [posts, gameApps, notFound]);

  const defs = useMemo<WindowDef[]>(
    () =>
      apps.map((app, index) => {
        const def = appToWindowDef(app, index);
        return notFound ? { ...def, defaultOpen: def.id === notFoundApp.id } : def;
      }),
    [apps, notFound],
  );

  return { apps, defs };
}
