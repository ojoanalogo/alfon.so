import { useEffect, useMemo, useRef, useState } from 'react';
import type { DesktopIcon } from '@/config';
import { clampBoxToWorkArea } from '../lib/geometry';
import { iconFootprint, iconPositionsForIcons, type IconPosition } from '../lib/iconGrid';

export type { IconPosition };

/** Keep an icon within the visible desktop area (only runs in the browser). */
function clampPosition(pos: IconPosition): IconPosition {
  const { width, height } = iconFootprint(window.innerWidth);
  return clampBoxToWorkArea(pos.x, pos.y, width, height, window.innerWidth, window.innerHeight);
}

function withoutIds(prev: Set<string>, ids: string[]): Set<string> {
  if (prev.size === 0) return prev;
  const next = new Set(prev);
  ids.forEach((id) => next.delete(id));
  return next;
}

export interface DesktopIconsState {
  positions: Record<string, IconPosition>;
  selected: Set<string>;
  /** Icons removed from the desktop (in the trash or emptied). */
  deletedCount: number;
  visibleIcons: DesktopIcon[];
  /** Icons currently sitting in the trash (restorable). */
  trashedIcons: DesktopIcon[];
  isSelected: (id: string) => boolean;
  selectOnly: (id: string) => void;
  toggleSelection: (id: string) => void;
  setSelection: (ids: string[]) => void;
  clearSelection: () => void;
  /** Move the given icons by a delta from the supplied origin positions. */
  moveIcons: (origins: Record<string, IconPosition>, dx: number, dy: number) => void;
  deleteIcons: (ids: string[]) => void;
  /** Bring specific icons back from the trash to the desktop. */
  restoreIcons: (ids: string[]) => void;
  /** Permanently empty the trash (icons stay gone until reload). */
  emptyTrash: () => void;
  /** Bring back every removed icon (trash + emptied). */
  restoreAll: () => void;
}

export function useDesktopIcons(icons: DesktopIcon[]): DesktopIconsState {
  const [positions, setPositions] = useState<Record<string, IconPosition>>(() =>
    iconPositionsForIcons(icons),
  );
  const [selected, setSelectedState] = useState<Set<string>>(() => new Set());
  /** In the trash, restorable. */
  const [deleted, setDeleted] = useState<Set<string>>(() => new Set());
  /** Emptied from the trash — gone until reload. */
  const [purged, setPurged] = useState<Set<string>>(() => new Set());

  // Mirror the trash set in a ref so emptyTrash can read the latest value
  // without nesting updaters.
  const deletedRef = useRef(deleted);
  deletedRef.current = deleted;

  useEffect(() => {
    let raf = 0;
    function relayout() {
      raf = 0;
      setPositions((prev) => {
        const next: Record<string, IconPosition> = {};
        // Iterate every icon, not just the visible ones, so a trashed icon keeps
        // its custom position across a resize and lands there again on restore.
        for (const icon of icons) {
          const pos = prev[icon.id];
          if (pos) next[icon.id] = clampPosition(pos);
        }
        return next;
      });
    }
    // Coalesce resize bursts into one relayout per frame.
    function schedule() {
      if (raf === 0) raf = requestAnimationFrame(relayout);
    }
    window.addEventListener('resize', schedule);
    return () => {
      if (raf !== 0) cancelAnimationFrame(raf);
      window.removeEventListener('resize', schedule);
    };
  }, [icons]);

  const visibleIcons = useMemo(
    () => icons.filter((icon) => !deleted.has(icon.id) && !purged.has(icon.id)),
    [icons, deleted, purged],
  );

  const trashedIcons = useMemo(
    () => icons.filter((icon) => deleted.has(icon.id)),
    [icons, deleted],
  );

  const isSelected = (id: string) => selected.has(id);

  function selectOnly(id: string) {
    setSelectedState((prev) => (prev.size === 1 && prev.has(id) ? prev : new Set([id])));
  }

  function toggleSelection(id: string) {
    setSelectedState((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function setSelection(ids: string[]) {
    setSelectedState((prev) =>
      prev.size === ids.length && ids.every((id) => prev.has(id)) ? prev : new Set(ids),
    );
  }

  function clearSelection() {
    setSelectedState((prev) => (prev.size === 0 ? prev : new Set()));
  }

  function moveIcons(origins: Record<string, IconPosition>, dx: number, dy: number) {
    setPositions((prev) => {
      const next = { ...prev };
      for (const [id, origin] of Object.entries(origins)) {
        next[id] = clampPosition({ x: origin.x + dx, y: origin.y + dy });
      }
      return next;
    });
  }

  function deleteIcons(ids: string[]) {
    setDeleted((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return next;
    });
    setSelectedState((prev) => withoutIds(prev, ids));
  }

  function restoreIcons(ids: string[]) {
    setDeleted((prev) => withoutIds(prev, ids));
  }

  function emptyTrash() {
    // Read the trashed set from a ref and issue two independent, pure updates,
    // rather than triggering setPurged as a side effect inside the setDeleted
    // updater (updaters may run twice, e.g. under StrictMode).
    const toPurge = deletedRef.current;
    if (toPurge.size === 0) return;
    setPurged((prev) => {
      const next = new Set(prev);
      toPurge.forEach((id) => next.add(id));
      return next;
    });
    setDeleted(new Set());
  }

  function restoreAll() {
    setDeleted((prev) => (prev.size === 0 ? prev : new Set()));
    setPurged((prev) => (prev.size === 0 ? prev : new Set()));
  }

  return {
    positions,
    selected,
    deletedCount: deleted.size + purged.size,
    visibleIcons,
    trashedIcons,
    isSelected,
    selectOnly,
    toggleSelection,
    setSelection,
    clearSelection,
    moveIcons,
    deleteIcons,
    restoreIcons,
    emptyTrash,
    restoreAll,
  };
}
