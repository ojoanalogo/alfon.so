import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { makeApp } from '@test/factories';
import { useTaskbarMeta } from './useTaskbarMeta';
import type { DesktopIconUrls } from '@desktop/lib/desktopIcons';

describe('useTaskbarMeta', () => {
  it('maps a simple string-title app to a WindowMeta keyed by id', () => {
    const apps = [makeApp({ id: 'notes', title: 'notes', iconUrl: '/notes.png' })];
    const { result } = renderHook(() => useTaskbarMeta(apps, {}));

    expect(Object.keys(result.current)).toEqual(['notes']);
    expect(result.current.notes).toEqual({
      iconSrc: '/notes.png',
      label: 'Notes',
      tooltip: 'Notes',
    });
  });

  it('falls back to the app id when the title is a function (not a string)', () => {
    const apps = [makeApp({ id: 'browser', title: () => 'dynamic title', iconUrl: '/b.png' })];
    const { result } = renderHook(() => useTaskbarMeta(apps, {}));

    // appLabel-style fallback: non-string title -> use id, then capitalize.
    expect(result.current.browser.label).toBe('Browser');
  });

  it('uses taskbarTooltip when provided, otherwise defaults to the label', () => {
    const apps = [
      makeApp({ id: 'a', title: 'alpha', iconUrl: '/a.png', taskbarTooltip: 'Custom Tip' }),
      makeApp({ id: 'b', title: 'bravo', iconUrl: '/b.png' }),
    ];
    const { result } = renderHook(() => useTaskbarMeta(apps, {}));

    expect(result.current.a.tooltip).toBe('Custom Tip');
    expect(result.current.b.tooltip).toBe(result.current.b.label);
    expect(result.current.b.tooltip).toBe('Bravo');
  });

  it('resolves iconSrc from iconKey via the url map when iconUrl is absent', () => {
    const urls: DesktopIconUrls = { notes: '/resolved.png' };
    const apps = [makeApp({ id: 'notes', title: 'notes', iconKey: 'notes' as never })];
    const { result } = renderHook(() => useTaskbarMeta(apps, urls));

    expect(result.current.notes.iconSrc).toBe('/resolved.png');
  });

  it('overrides the label with the bare trash-junk filename for junk apps', () => {
    // happy is wired to a TRASH_JUNK entry with appId set.
    const apps = [makeApp({ id: 'happy', title: 'A Wholesome Video', iconUrl: '/v.png' })];
    const { result } = renderHook(() => useTaskbarMeta(apps, {}));

    // Raw junk name is 'no_abrir.mp4'; formatWindowTitle capitalizes the first
    // LETTER it finds.
    expect(result.current.happy.label).toBe('No_abrir.mp4');
    // tooltip defaults to the (junk-overridden) label.
    expect(result.current.happy.tooltip).toBe('No_abrir.mp4');
  });
});
