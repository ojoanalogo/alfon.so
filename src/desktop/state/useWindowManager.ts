import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { WindowDef, WindowGeometry, WindowState } from '../types';
import { resolveWindowGeometry, effectiveMinWidth } from '../lib/viewport';
import { MIN_WIDTH, MIN_HEIGHT } from '../lib/layoutConstants';

function createInitialState(
  defs: WindowDef[],
  viewportWidth: number,
  viewportHeight: number,
): Record<string, WindowState> {
  const entries = defs.map((def) => {
    const geometry = resolveWindowGeometry(def, viewportWidth, viewportHeight);
    const state: WindowState = {
      id: def.id,
      ...geometry,
      open: Boolean(def.defaultOpen),
      minimized: false,
      maximized: false,
      zIndex: def.initialZ,
      height: def.defaultHeight ?? geometry.height,
    };
    return [def.id, state] as const;
  });
  return Object.fromEntries(entries);
}

/** Keep open/focus UI while replacing layout derived from the viewport. */
export function mergeWindowUiState(
  fresh: Record<string, WindowState>,
  prev: Record<string, WindowState>,
  centeredIds: ReadonlySet<string>,
): Record<string, WindowState> {
  const merged = { ...fresh };
  for (const id of Object.keys(merged)) {
    const previous = prev[id];
    if (!previous) continue;
    merged[id] = {
      ...merged[id],
      open: previous.open,
      minimized: previous.minimized,
      maximized: previous.maximized,
      zIndex: previous.zIndex,
      userSized: previous.userSized,
    };
    // Keep custom geometry after a user move/resize, AND keep a centered window's
    // measured frame (the center hook owns it — never reseed it from the
    // MIN_HEIGHT placeholder).
    const keepGeometry =
      (previous.userSized || centeredIds.has(id)) &&
      previous.open &&
      !previous.minimized &&
      !previous.maximized;
    if (keepGeometry) {
      merged[id] = {
        ...merged[id],
        x: previous.x,
        y: previous.y,
        width: previous.width,
        height: previous.height,
      };
    }
  }
  return merged;
}

/** Apply an app's default geometry to a window, clearing the user-resized flag. */
function applyDefaultGeometry(
  target: WindowState,
  geo: WindowGeometry,
  def: WindowDef,
): WindowState {
  return {
    ...target,
    width: geo.width,
    height: def.defaultHeight ?? geo.height ?? target.height,
    userSized: false,
    ...(def.center ? {} : { x: geo.x, y: geo.y }),
  };
}

function patchWindow(
  prev: Record<string, WindowState>,
  id: string,
  patch: Partial<WindowState>,
): Record<string, WindowState> {
  const target = prev[id];
  return target ? { ...prev, [id]: { ...target, ...patch } } : prev;
}

function geometryUnchanged(next: WindowState, target: WindowState): boolean {
  return (
    next.x === target.x &&
    next.y === target.y &&
    next.width === target.width &&
    next.height === target.height
  );
}

export interface WindowManager {
  windows: Record<string, WindowState>;
  order: string[];
  focusedId: string | null;
  open: (id: string) => void;
  close: (id: string) => void;
  minimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  focus: (id: string) => void;
  /** Open windows are moved off-screen to reveal the desktop. */
  desktopShown: boolean;
  /** Reveal the desktop, or bring the windows back if it is already revealed. */
  toggleDesktop: () => void;
  /** Apply a user-driven move/resize; marks the window user-placed. */
  setUserGeometry: (id: string, geometry: Partial<WindowGeometry>) => void;
  /** Apply an automatic placement/correction; never marks the window user-placed. */
  correctLayout: (id: string, geometry: Partial<WindowGeometry>) => void;
  /**
   * Recompute default geometry for closed windows from the live viewport. Open
   * windows are left alone — centered ones are owned by `useWindowCenterLayout`,
   * which measures their real box and reports back through `correctLayout`.
   */
  relayoutToViewport: (viewportWidth: number, viewportHeight: number) => void;
}

export function useWindowManager(
  defs: WindowDef[],
  viewportWidth: number,
  viewportHeight: number,
): WindowManager {
  const order = defs.map((def) => def.id);
  const centeredIds = useMemo(
    () => new Set(defs.filter((def) => def.center).map((def) => def.id)),
    [defs],
  );
  const [windows, setWindows] = useState<Record<string, WindowState>>(() =>
    createInitialState(defs, viewportWidth, viewportHeight),
  );

  const topZ = useRef(Math.max(10, ...defs.map((def) => def.initialZ)));
  const [focusedId, setFocusedId] = useState<string | null>(() => {
    const firstOpen = defs.find((def) => def.defaultOpen);
    return firstOpen ? firstOpen.id : null;
  });

  const [desktopShown, setDesktopShown] = useState(false);
  // The strips at the edges are measured for one viewport size, so a resize brings the windows back.
  useEffect(() => setDesktopShown(false), [viewportWidth, viewportHeight]);

  // Recompute layout from the real viewport once on mount (props can be the SSR
  // fallback, and the responsive layout pass may not have committed yet).
  const syncedToWindowViewport = useRef(false);
  useLayoutEffect(() => {
    if (syncedToWindowViewport.current) return;
    syncedToWindowViewport.current = true;
    const vw = window.innerWidth > 0 ? window.innerWidth : viewportWidth;
    const vh = window.innerHeight > 0 ? window.innerHeight : viewportHeight;
    setWindows((prev) => mergeWindowUiState(createInitialState(defs, vw, vh), prev, centeredIds));
  }, [defs, centeredIds]);

  // Game apps (and other defs) can arrive after the first viewport sync. Add
  // only the new ids so an already-open window keeps its geometry.
  useLayoutEffect(() => {
    const vw = window.innerWidth > 0 ? window.innerWidth : viewportWidth;
    const vh = window.innerHeight > 0 ? window.innerHeight : viewportHeight;
    setWindows((prev) => {
      const missing = defs.filter((def) => !prev[def.id]);
      if (missing.length === 0) return prev;
      return { ...prev, ...createInitialState(missing, vw, vh) };
    });
  }, [defs, viewportWidth, viewportHeight]);

  // Refs let bringToFront compare against the latest committed focus/z.
  const focusedIdRef = useRef(focusedId);
  focusedIdRef.current = focusedId;
  const windowsRef = useRef(windows);
  windowsRef.current = windows;

  function bringToFront(id: string) {
    setDesktopShown(false);
    const target = windowsRef.current[id];
    // Already the focused, top-most window — pointer-downs on it are common, so
    // skip the z bump + state write that would otherwise force a no-op re-render.
    const alreadyTop = !!target && focusedIdRef.current === id && target.zIndex === topZ.current;
    if (target && !alreadyTop) {
      topZ.current += 1;
      const z = topZ.current;
      setWindows((prev) => patchWindow(prev, id, { zIndex: z }));
    }
    setFocusedId(id);
  }

  // `open` fully places a window on the closed→open transition: it resets
  // userSized and resolves the declared default geometry. Restoring a minimized
  // (already-open) window deliberately preserves its current geometry.
  function open(id: string) {
    const def = defs.find((entry) => entry.id === id);
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    setWindows((prev) => {
      const target = prev[id];
      if (!target) return prev;

      const wasClosed = !target.open;
      let next: WindowState = { ...target, open: true, minimized: false };

      if (wasClosed && def) {
        const geo = resolveWindowGeometry(def, vw, vh);
        next = applyDefaultGeometry(next, geo, def);
      }

      return { ...prev, [id]: next };
    });
    bringToFront(id);
  }

  function close(id: string) {
    setWindows((prev) =>
      patchWindow(prev, id, { open: false, minimized: false, maximized: false }),
    );
    setFocusedId((current) => (current === id ? null : current));
  }

  function minimize(id: string) {
    setWindows((prev) => patchWindow(prev, id, { minimized: true }));
    setFocusedId((current) => (current === id ? null : current));
  }

  function toggleMaximize(id: string) {
    setWindows((prev) => {
      const target = prev[id];
      if (!target || !target.open) return prev;
      return { ...prev, [id]: { ...target, maximized: !target.maximized } };
    });
    bringToFront(id);
  }

  function normalizeGeometryPatch(
    id: string,
    geometry: Partial<WindowGeometry>,
    target: WindowState,
    markUserSized: boolean,
  ): Partial<WindowGeometry> | null {
    const def = defs.find((entry) => entry.id === id);
    const vw = window.innerWidth;
    const minW = def ? effectiveMinWidth(def, vw) : Math.min(MIN_WIDTH, vw - 16);
    const next: Partial<WindowGeometry> & { userSized?: boolean } = { ...geometry };
    if (next.width != null) next.width = Math.max(minW, next.width);
    if (next.height != null) next.height = Math.max(MIN_HEIGHT, next.height);
    if (markUserSized) next.userSized = true;
    const changed = (Object.keys(next) as (keyof typeof next)[]).some(
      (key) => next[key] !== target[key],
    );
    return changed ? next : null;
  }

  function applyPatch(id: string, geometry: Partial<WindowGeometry>, markUserSized: boolean) {
    setWindows((prev) => {
      const target = prev[id];
      if (!target) return prev;
      const next = normalizeGeometryPatch(id, geometry, target, markUserSized);
      if (!next) return prev;
      return { ...prev, [id]: { ...target, ...next } };
    });
  }

  function setUserGeometry(id: string, geometry: Partial<WindowGeometry>) {
    applyPatch(id, geometry, true);
  }

  function correctLayout(id: string, geometry: Partial<WindowGeometry>) {
    applyPatch(id, geometry, false);
  }

  const relayoutToViewport = useCallback(
    (vw: number, vh: number) => {
      setWindows((prev) => {
        let next: Record<string, WindowState> | null = null;
        for (const def of defs) {
          const target = prev[def.id];
          if (!target || target.open) continue;
          const geo = resolveWindowGeometry(def, vw, vh);
          const updated: WindowState = {
            ...target,
            x: geo.x,
            y: geo.y,
            width: geo.width,
            height: def.defaultHeight ?? geo.height,
          };
          if (geometryUnchanged(updated, target)) continue;
          if (!next) next = { ...prev };
          next[def.id] = updated;
        }
        return next ?? prev;
      });
    },
    [defs],
  );

  function toggleDesktop() {
    const visible = Object.values(windows).filter((win) => win.open && !win.minimized);
    if (desktopShown && visible.length > 0) {
      bringToFront(visible.reduce((top, win) => (win.zIndex > top.zIndex ? win : top)).id);
      return;
    }
    setDesktopShown(visible.length > 0);
    setFocusedId(null);
  }

  return {
    windows,
    order,
    focusedId,
    open,
    close,
    minimize,
    toggleMaximize,
    focus: bringToFront,
    desktopShown,
    toggleDesktop,
    setUserGeometry,
    correctLayout,
    relayoutToViewport,
  };
}
