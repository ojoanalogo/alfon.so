import { useMemo, type RefObject } from 'react';
import type { TargetAndTransition, Variants } from 'framer-motion';
import { taskbarHeight } from '../lib/layoutConstants';

/**
 * Measure the genie-minimize delta: from the window's bottom-center to the
 * center of its taskbar tab (so the window appears to suck into the taskbar).
 * Falls back to a downward slide toward the taskbar when no tab is found.
 */
export function measureGenieTarget(
  el: HTMLElement | null,
  windowId: string,
): { dx: number; dy: number } {
  if (!el) return { dx: 0, dy: 360 };
  const rect = el.getBoundingClientRect();
  const winCenterX = rect.left + rect.width / 2;
  const winBottomY = rect.top + rect.height;
  const tab = document.querySelector(`[data-taskbar-window="${windowId}"]`);
  if (tab) {
    const tabRect = tab.getBoundingClientRect();
    return {
      dx: tabRect.left + tabRect.width / 2 - winCenterX,
      dy: tabRect.top + tabRect.height / 2 - winBottomY,
    };
  }
  return { dx: 0, dy: window.innerHeight - winBottomY + 48 };
}

/** How much of a window stays visible under the desktop frame (px); slightly thinner than it. */
const PEEK = { side: 10, bottom: 14 };

/** Extra slide across the main direction: a base amount plus a share of the distance to the middle. */
const drift = (fromMiddle: number) =>
  Math.sign(fromMiddle || 1) * (40 + Math.abs(fromMiddle) * 0.4);

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * Offset that pushes a window away from the middle of the desktop until only a
 * strip of it peeks out: down when it sits clearly low, otherwise to its side.
 * Uses the layout box, not the painted one, so a click mid-animation still
 * measures from the window's resting place.
 */
export function measureAsideOffset(el: HTMLElement | null): { x: number; y: number } {
  if (!el) return { x: 0, y: 0 };
  const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = el;
  const areaWidth = window.innerWidth;
  const areaHeight = window.innerHeight - taskbarHeight();
  const dx = left + width / 2 - areaWidth / 2;
  const dy = top + height / 2 - areaHeight / 2;

  // The clamps keep at least half of the window's edge on screen.
  if (dy / areaHeight > Math.abs(dx) / areaWidth + 0.1) {
    const newLeft = clamp(left + drift(dx), -width / 2, areaWidth - width / 2);
    return { x: newLeft - left, y: areaHeight - PEEK.bottom - top };
  }
  const newTop = clamp(top + drift(dy), -height / 2, areaHeight - height / 2);
  return {
    x: dx >= 0 ? areaWidth - PEEK.side - left : PEEK.side - left - width,
    y: newTop - top,
  };
}

/** Smooth glide without bounce, like the macOS "show desktop" gesture. */
const ASIDE_GLIDE = { duration: 0.5, ease: [0.32, 0.72, 0, 1] } as const;

/**
 * Framer-motion variants for the window shell: spring-in on open, fade on close,
 * a genie suck-to-taskbar on minimize, and a glide to the screen edge and back when the
 * desktop is revealed. The minimized and aside targets are measured lazily at animation time
 * from the live DOM box.
 */
export function useWindowVariants(
  rootRef: RefObject<HTMLElement | null>,
  windowId: string,
  prefersReduced: boolean,
): Variants {
  return useMemo<Variants>(
    () => ({
      open: (_custom: unknown, current: TargetAndTransition) => ({
        opacity: 1,
        scaleX: 1,
        scaleY: 1,
        x: 0,
        y: 0,
        transition: prefersReduced
          ? { duration: 0 }
          : // Displaced at full size means it comes back from the edge; minimized is shrunk.
            (current.x || current.y) && current.scaleX === 1
            ? { ...ASIDE_GLIDE, opacity: { duration: 0 } }
            : { type: 'spring', stiffness: 460, damping: 34, mass: 0.85 },
      }),
      closed: {
        opacity: 0,
        scaleX: 0.9,
        scaleY: 0.9,
        x: 0,
        y: 0,
        transition: prefersReduced ? { duration: 0 } : { duration: 0.16, ease: 'easeIn' },
      },
      minimized: () => {
        const target = measureGenieTarget(rootRef.current, windowId);
        return {
          opacity: 0,
          scaleX: 0.12,
          scaleY: 0.02,
          x: target.dx,
          y: target.dy,
          transition: prefersReduced
            ? { duration: 0 }
            : { duration: 0.42, ease: [0.4, 0.05, 0.25, 1] },
        };
      },
      aside: () => ({
        opacity: 1,
        scaleX: 1,
        scaleY: 1,
        ...measureAsideOffset(rootRef.current),
        transition: prefersReduced ? { duration: 0 } : ASIDE_GLIDE,
      }),
    }),
    [rootRef, windowId, prefersReduced],
  );
}
