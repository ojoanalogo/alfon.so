import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { makeWindowState } from '@test/factories';
import { setViewport, flushFrame } from '@test/helpers';
import { useResponsiveLayout } from './useResponsiveLayout';
import type { WindowManager } from './useWindowManager';
import type { WindowState } from '../types';

// jsdom defaults window.innerWidth to 1024 (desktop). We pin both dims so the
// hook's `window.innerWidth/Height` reads are deterministic.
const DESKTOP_VW = 1024;
const DESKTOP_VH = 768;

/**
 * Minimal WindowManager stub: useResponsiveLayout only uses `open` and
 * `relayoutToViewport`. Everything else is filled with no-ops so the type
 * checks but is never exercised.
 */
function makeWm(windows: Record<string, WindowState> = {}): WindowManager {
  const noop = vi.fn();
  return {
    windows,
    order: Object.keys(windows),
    focusedId: null,
    open: vi.fn(),
    close: noop,
    minimize: noop,
    toggleMaximize: noop,
    focus: noop,
    desktopShown: false,
    toggleDesktop: noop,
    setUserGeometry: vi.fn(),
    correctLayout: vi.fn(),
    relayoutToViewport: vi.fn(),
  } as unknown as WindowManager;
}

beforeEach(() => {
  setViewport(DESKTOP_VW, DESKTOP_VH);
  document.body.className = '';
});

describe('useResponsiveLayout - relayout', () => {
  it('uses relayoutToViewport on a desktop viewport', () => {
    const wm = makeWm({ a: makeWindowState({ id: 'a', open: true }) });

    renderHook(() => useResponsiveLayout(wm, { width: DESKTOP_VW, height: DESKTOP_VH }));

    expect(wm.relayoutToViewport).toHaveBeenCalledWith(DESKTOP_VW, DESKTOP_VH);
  });

  it('uses relayoutToViewport on a short landscape viewport', () => {
    const landscapeVw = 844;
    const landscapeVh = 390;
    setViewport(landscapeVw, landscapeVh);
    const wm = makeWm({ a: makeWindowState({ id: 'a', open: true, minimized: false }) });

    renderHook(() => useResponsiveLayout(wm, { width: landscapeVw, height: landscapeVh }));

    expect(wm.relayoutToViewport).toHaveBeenCalledWith(landscapeVw, landscapeVh);
  });
});

describe('useResponsiveLayout - viewport change', () => {
  it('re-runs the layout pass when the viewport prop changes', () => {
    const wm = makeWm({ a: makeWindowState({ id: 'a', open: true }) });
    const { rerender } = renderHook(({ viewport }) => useResponsiveLayout(wm, viewport), {
      initialProps: { viewport: { width: DESKTOP_VW, height: DESKTOP_VH } },
    });
    vi.mocked(wm.relayoutToViewport).mockClear();

    setViewport(900, 700);
    rerender({ viewport: { width: 900, height: 700 } });

    expect(wm.relayoutToViewport).toHaveBeenCalledWith(900, 700);
  });
});

describe('useResponsiveLayout - fonts ready', () => {
  it('runs an extra layout pass when document.fonts.ready resolves', async () => {
    let resolveReady: () => void = () => {};
    const ready = new Promise<void>((r) => {
      resolveReady = r;
    });
    Object.defineProperty(document, 'fonts', { value: { ready }, configurable: true });

    try {
      const wm = makeWm({ a: makeWindowState({ id: 'a', open: false }) });
      renderHook(() => useResponsiveLayout(wm, { width: DESKTOP_VW, height: DESKTOP_VH }));

      for (let i = 0; i < 3; i += 1) await act(flushFrame);
      const before = (wm.relayoutToViewport as ReturnType<typeof vi.fn>).mock.calls.length;

      // Fonts settling bumps the layout epoch → one more relayout pass.
      await act(async () => {
        resolveReady();
        await ready;
        await flushFrame();
      });

      const after = (wm.relayoutToViewport as ReturnType<typeof vi.fn>).mock.calls.length;
      expect(after).toBeGreaterThan(before);
    } finally {
      delete (document as { fonts?: unknown }).fonts;
    }
  });
});

describe('useResponsiveLayout - openWindow', () => {
  it('opens the window via wm.open without a second layout pass', () => {
    const wm = makeWm({ a: makeWindowState({ id: 'a', open: false }) });
    const { result } = renderHook(() =>
      useResponsiveLayout(wm, { width: DESKTOP_VW, height: DESKTOP_VH }),
    );

    act(() => {
      result.current.openWindow('a');
    });

    // wm.open fully places a fresh open, so there is no extra work.
    expect(wm.open).toHaveBeenCalledWith('a');
    expect(wm.correctLayout).not.toHaveBeenCalled();
  });
});

describe('useResponsiveLayout - viewport guard', () => {
  it('skips the layout pass when the browser reports a zero viewport', () => {
    setViewport(0, 0);
    const wm = makeWm({ a: makeWindowState({ id: 'a', open: true }) });

    renderHook(() => useResponsiveLayout(wm, { width: 0, height: 0 }));

    expect(wm.relayoutToViewport).not.toHaveBeenCalled();
  });
});
