import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import { createRef } from 'react';
import { TASKBAR_HEIGHT } from '../lib/layoutConstants';
import { measureAsideOffset, measureGenieTarget, useWindowVariants } from './useWindowVariants';

type TransitionVariant = { transition: { duration?: number; type?: string } };
const asTransition = (v: unknown) => v as TransitionVariant;
const callOpen = (v: unknown, current: { x?: number; y?: number; scaleX?: number } = {}) =>
  (v as (custom: unknown, current: object) => TransitionVariant)(undefined, current);
const callMinimized = (v: unknown) => (v as () => TransitionVariant)();

function makeBox(rect: Partial<DOMRect>): HTMLElement {
  const el = document.createElement('div');
  el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 0, height: 0, ...rect }) as DOMRect;
  return el;
}

describe('measureGenieTarget', () => {
  it('falls back to a downward slide when the element is missing', () => {
    expect(measureGenieTarget(null, 'a')).toEqual({ dx: 0, dy: 360 });
  });

  it('slides toward the taskbar when no matching tab exists', () => {
    const el = makeBox({ left: 200, top: 100, width: 400, height: 300 });
    const winBottomY = 100 + 300;
    const { dx, dy } = measureGenieTarget(el, 'no-tab');
    expect(dx).toBe(0);
    expect(dy).toBe(window.innerHeight - winBottomY + 48);
  });

  it('targets the center of the matching taskbar tab', () => {
    const tab = makeBox({ left: 500, top: 760, width: 40, height: 30 });
    tab.setAttribute('data-taskbar-window', 'notes');
    document.body.appendChild(tab);

    const el = makeBox({ left: 200, top: 100, width: 400, height: 300 });
    const winCenterX = 200 + 400 / 2;
    const winBottomY = 100 + 300;
    const { dx, dy } = measureGenieTarget(el, 'notes');
    expect(dx).toBe(500 + 40 / 2 - winCenterX);
    expect(dy).toBe(760 + 30 / 2 - winBottomY);

    tab.remove();
  });
});

describe('measureAsideOffset', () => {
  const areaHeight = window.innerHeight - TASKBAR_HEIGHT;

  /** Where a window (300x200, centered at the given point) ends up. */
  function moveAside(centerX: number, centerY: number) {
    const left = centerX - 150;
    const top = centerY - 100;
    const el = document.createElement('div');
    Object.defineProperties(el, {
      offsetLeft: { value: left },
      offsetTop: { value: top },
      offsetWidth: { value: 300 },
      offsetHeight: { value: 200 },
    });
    const { x, y } = measureAsideOffset(el);
    return { left: left + x, right: left + x + 300, top: top + y, shiftX: x, shiftY: y };
  }

  it('leaves a strip visible at the nearest side and drifts away from the middle', () => {
    const upperLeft = moveAside(200, areaHeight / 2 - 100);
    expect(upperLeft.right).toBe(10);
    expect(upperLeft.shiftY).toBeLessThan(0);

    const lowerRight = moveAside(window.innerWidth - 200, areaHeight / 2 + 100);
    expect(lowerRight.left).toBe(window.innerWidth - 10);
    expect(lowerRight.shiftY).toBeGreaterThan(0);
  });

  it('sends a low window down, leaving a strip above the taskbar', () => {
    const low = moveAside(window.innerWidth / 2 - 50, areaHeight - 110);
    expect(low.top).toBe(areaHeight - 14);
    expect(low.shiftX).toBeLessThan(0);
  });

  it('sends a high window to the side, with half of its edge still on screen', () => {
    const high = moveAside(window.innerWidth / 2 + 50, 0);
    expect(high.left).toBe(window.innerWidth - 10);
    expect(high.top).toBe(-100);
  });
});

describe('useWindowVariants', () => {
  it('uses instant (duration 0) transitions when reduced motion is preferred', () => {
    const ref = createRef<HTMLElement>();
    const { result } = renderHook(() => useWindowVariants(ref, 'notes', true));
    expect(callOpen(result.current.open).transition).toEqual({ duration: 0 });
    expect(asTransition(result.current.closed).transition).toEqual({ duration: 0 });
    expect(callMinimized(result.current.minimized).transition).toEqual({ duration: 0 });
  });

  it('uses spring/eased transitions when motion is allowed', () => {
    const ref = createRef<HTMLElement>();
    const { result } = renderHook(() => useWindowVariants(ref, 'notes', false));
    expect(callOpen(result.current.open).transition.type).toBe('spring');
    expect(callMinimized(result.current.minimized).transition.duration).toBe(0.42);
  });

  it('glides back from the edge without a spring, but springs back from the taskbar', () => {
    const ref = createRef<HTMLElement>();
    const { result } = renderHook(() => useWindowVariants(ref, 'notes', false));
    const fromEdge = callOpen(result.current.open, { x: 800, scaleX: 1 });
    const fromBelow = callOpen(result.current.open, { x: 0, y: 500, scaleX: 1 });
    const fromTaskbar = callOpen(result.current.open, { x: 800, scaleX: 0.12 });
    expect(fromEdge.transition.duration).toBe(0.5);
    expect(fromBelow.transition.duration).toBe(0.5);
    expect(fromTaskbar.transition.type).toBe('spring');
  });
});
