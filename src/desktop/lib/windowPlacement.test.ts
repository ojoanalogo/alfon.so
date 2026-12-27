import { describe, it, expect } from 'vitest';
import { positionNearCenter, JITTER_X, JITTER_Y } from './windowPlacement';
import { EDGE_MARGIN, TASKBAR_HEIGHT } from './layoutConstants';

describe('positionNearCenter', () => {
  it('is deterministic for a given window id (hash-seeded jitter)', () => {
    const a = positionNearCenter(1200, 800, 400, 300, 'notes');
    const b = positionNearCenter(1200, 800, 400, 300, 'notes');
    expect(a).toEqual(b);
  });

  it('gives different placements for different ids', () => {
    const a = positionNearCenter(1200, 800, 400, 300, 'notes');
    const b = positionNearCenter(1200, 800, 400, 300, 'terminal');
    expect(a).not.toEqual(b);
  });

  it('places the window within the jitter radius of the viewport center', () => {
    const vw = 1600;
    const vh = 1000;
    const ww = 400;
    const wh = 300;
    const centerX = (vw - ww) / 2;
    const centerY = (vh - TASKBAR_HEIGHT - wh) / 2;
    const { x, y } = positionNearCenter(vw, vh, ww, wh, 'notes');
    expect(Math.abs(x - centerX)).toBeLessThanOrEqual(JITTER_X);
    expect(Math.abs(y - centerY)).toBeLessThanOrEqual(JITTER_Y);
  });

  it('clamps to EDGE_MARGIN when the window is larger than the work area', () => {
    const { x, y } = positionNearCenter(500, 400, 900, 700, 'too-big');
    expect(x).toBe(EDGE_MARGIN);
    expect(y).toBe(EDGE_MARGIN);
  });

  it('returns integer coordinates', () => {
    const { x, y } = positionNearCenter(1234, 777, 401, 333, 'round');
    expect(Number.isInteger(x)).toBe(true);
    expect(Number.isInteger(y)).toBe(true);
  });
});
