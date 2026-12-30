import { Fragment, useEffect, useMemo, useRef } from 'react';
import { HOME_TITLE } from '@/config';
import { appsToIconDefinitions } from './apps/appIcons';
import { resolveDesktopIcons } from './lib/desktopIcons';
import { useIconPack } from './state/IconPackContext';
import { NOT_FOUND_APP_ID, TRASH_APP_ID } from './lib/appIds';
import { useBrowserHistories } from './wrappers/browser/useBrowserHistories';
import { useWindowManager } from './state/useWindowManager';
import type { AppDefinition, WindowChromeProps } from '@desktop/wrappers';
import type { BlogPostSummary, WindowDef, WindowGeometry } from './types';
import Wallpaper from './shell/Wallpaper';
import BootOverlay from './shell/BootOverlay';
import DesktopRevealFrame from './shell/DesktopRevealFrame';
import DesktopIcons from './shell/icons/DesktopIcons';
import Taskbar from './shell/taskbar/Taskbar';
import Papelera from './shell/trash/Papelera';
import { useDesktopIcons } from './state/useDesktopIcons';
import { useResponsiveLayout } from './state/useResponsiveLayout';
import { useTrashController } from './state/useTrashController';
import { useDesktopAppContextValue } from './state/useAppContext';
import { useKonamiCode } from './state/useKonamiCode';
import { useTaskbarMeta } from './state/useTaskbarMeta';
import { minWidthForDef } from './lib/layoutConstants';

interface DesktopShellProps {
  apps: AppDefinition[];
  defs: WindowDef[];
  posts: BlogPostSummary[];
  viewport: { width: number; height: number };
}

export default function DesktopShell({ apps, defs, posts, viewport }: DesktopShellProps) {
  const { urls: desktopIconUrls } = useIconPack();
  const wm = useWindowManager(defs, viewport.width, viewport.height);
  const browsers = useBrowserHistories();

  const { openWindow } = useResponsiveLayout(wm, viewport);

  useKonamiCode(() => openWindow('happy'));

  // Hydrate per-app initial URLs once per app definition.
  useEffect(() => {
    for (const app of apps) {
      if (app.initialBrowserUrl) {
        browsers.hydrateInitial(app.id, app.initialBrowserUrl);
      }
    }
  }, [apps, browsers]);

  // Once the visitor moves on from the 404 window this is the normal desktop, so
  // drop the missing URL: a reload or a copied link then leads home.
  const notFound = wm.windows[NOT_FOUND_APP_ID];
  const leftNotFound =
    !!notFound && (!notFound.open || (wm.focusedId !== null && wm.focusedId !== NOT_FOUND_APP_ID));
  useEffect(() => {
    if (!leftNotFound) return;
    window.history.replaceState(window.history.state, '', '/');
    document.title = HOME_TITLE;
  }, [leftNotFound]);

  const desktopIcons = useMemo(
    () => resolveDesktopIcons(appsToIconDefinitions(apps), desktopIconUrls),
    [apps, desktopIconUrls],
  );

  const icons = useDesktopIcons(desktopIcons);
  const trashRef = useRef<HTMLButtonElement>(null);
  const suppressTrashClickRef = useRef(false);

  const trash = useTrashController(icons, openWindow);

  const appContext = useDesktopAppContextValue({
    apps,
    posts,
    openWindow,
    browsers,
    trash,
    desktopIconUrls,
    correctLayout: wm.correctLayout,
  });

  const meta = useTaskbarMeta(apps, desktopIconUrls);

  function handleTaskbarSelect(id: string) {
    const win = wm.windows[id];
    if (!win) return;
    if (win.minimized) {
      openWindow(id);
    } else {
      wm.focus(id);
    }
  }

  function handleCloseAllWindows() {
    defs.forEach((def) => wm.close(def.id));
  }

  return (
    <>
      <Wallpaper />
      <BootOverlay />

      <DesktopIcons
        state={icons}
        onOpenWindow={openWindow}
        onDesktopClick={wm.toggleDesktop}
        trashRef={trashRef}
        suppressTrashClickRef={suppressTrashClickRef}
      />

      <div className="pointer-events-none relative min-h-full">
        {apps.map((app) => {
          const state = wm.windows[app.id];
          const def = defs.find((d) => d.id === app.id);
          if (!state || !def) return null;
          const win: WindowChromeProps = {
            state,
            focused: wm.focusedId === app.id,
            aside: wm.desktopShown,
            minWidth: minWidthForDef(def),
            defaultWidth: def.defaultWidth,
            defaultHeight: def.defaultHeight,
            minHeight: def.minHeight,
            center: def.center,
            onFocus: () => wm.focus(app.id),
            onClose: () => wm.close(app.id),
            onMinimize: () => wm.minimize(app.id),
            onToggleMaximize: () => wm.toggleMaximize(app.id),
            onGeometryChange: (geometry: Partial<WindowGeometry>, intent: 'user' | 'auto') =>
              intent === 'user'
                ? wm.setUserGeometry(app.id, geometry)
                : wm.correctLayout(app.id, geometry),
          };
          return <Fragment key={app.id}>{app.render(appContext, win)}</Fragment>;
        })}
      </div>

      <DesktopRevealFrame shown={wm.desktopShown} />

      <Taskbar
        windows={wm.windows}
        order={wm.order}
        focusedId={wm.focusedId}
        meta={meta}
        startMenuApps={desktopIcons}
        onSelect={handleTaskbarSelect}
        onMinimize={wm.minimize}
        onClose={wm.close}
        onOpenExternal={appContext.onOpenLink}
        onOpenWindow={openWindow}
        onCloseAllWindows={handleCloseAllWindows}
      />

      <Papelera
        iconUrls={desktopIconUrls}
        onOpen={() => openWindow(TRASH_APP_ID)}
        trashRef={trashRef}
        suppressNextClickRef={suppressTrashClickRef}
      />
    </>
  );
}
