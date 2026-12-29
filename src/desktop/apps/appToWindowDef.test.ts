import { describe, expect, it } from 'vitest';
import { makeApp } from '@test/factories';
import type { AppGeometry } from '@desktop/types';
import { appToWindowDef } from './appToWindowDef';

describe('appToWindowDef', () => {
  it('derives initialZ from BASE_Z (10) + index when geometry omits initialZ', () => {
    expect(appToWindowDef(makeApp()).initialZ).toBe(10);
    expect(appToWindowDef(makeApp(), 0).initialZ).toBe(10);
    expect(appToWindowDef(makeApp(), 3).initialZ).toBe(13);
    expect(appToWindowDef(makeApp(), 7).initialZ).toBe(17);
  });

  it('respects an explicit geometry.initialZ over the derived stacking value', () => {
    const win = appToWindowDef(makeApp({ geometry: { defaultWidth: 600, initialZ: 99 } }), 5);
    expect(win.initialZ).toBe(99);
  });

  it('uses the derived value when geometry.initialZ is 0 (falsy but defined)', () => {
    const win = appToWindowDef(makeApp({ geometry: { defaultWidth: 600, initialZ: 0 } }), 4);
    expect(win.initialZ).toBe(0);
  });

  it('propagates all geometry fields onto the WindowDef', () => {
    const geometry: AppGeometry = {
      defaultWidth: 720,
      defaultHeight: 480,
      minHeight: 200,
      minWidth: 320,
      center: true,
      defaultOpen: true,
    };
    const win = appToWindowDef(makeApp({ geometry }));
    expect(win.defaultWidth).toBe(720);
    expect(win.defaultHeight).toBe(480);
    expect(win.minHeight).toBe(200);
    expect(win.minWidth).toBe(320);
    expect(win.center).toBe(true);
    expect(win.defaultOpen).toBe(true);
  });

  it('preserves a null/content-driven height by omitting defaultHeight', () => {
    const win = appToWindowDef(makeApp({ geometry: { defaultWidth: 500 } }));
    expect(win.defaultHeight).toBeUndefined();
  });

  it('returns a WindowDef with the required shape', () => {
    const win = appToWindowDef(makeApp());
    expect(win).toMatchObject({
      id: 'test',
      defaultWidth: 600,
      initialZ: 10,
    });
    expect('title' in win).toBe(false);
    expect('defaultX' in win).toBe(false);
    expect('defaultY' in win).toBe(false);
  });
});
