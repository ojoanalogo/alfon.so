import type { WindowDef, WindowGeometry } from '../types';
import { positionNearCenter } from './windowPlacement';
import { centerInWorkArea } from './geometry';
import {
  minWidthForDef,
  isLandscapePhoneViewport,
  MIN_HEIGHT,
  EDGE_MARGIN,
  LANDSCAPE_PHONE_WIDTH_FRACTION,
  LANDSCAPE_PHONE_HEIGHT_FRACTION,
  readSafeAreaInsets,
  taskbarReservedHeight,
} from './layoutConstants';

export function effectiveMinWidth(def: WindowDef, viewportWidth: number): number {
  const configured = minWidthForDef(def);
  const available = Math.max(240, viewportWidth - EDGE_MARGIN * 2);
  return Math.min(configured, available);
}

/** Clamp a default width to the viewport's usable span, never below `minWidth`. */
export function clampWidth(defaultWidth: number, minWidth: number, viewportWidth: number): number {
  const available = Math.max(240, viewportWidth - EDGE_MARGIN * 2);
  return Math.max(minWidth, Math.min(defaultWidth, available));
}

/** Cap width for phone-landscape viewports so windows don't span edge-to-edge. */
function landscapePhoneWidthCap(viewportWidth: number): number {
  return Math.round(viewportWidth * LANDSCAPE_PHONE_WIDTH_FRACTION);
}

/** Cap height for phone-landscape viewports based on the work area. */
function landscapePhoneHeightCap(viewportHeight: number): number {
  const safe = readSafeAreaInsets();
  const workH = viewportHeight - safe.top - taskbarReservedHeight(safe.bottom) - EDGE_MARGIN * 2;
  return Math.round(workH * LANDSCAPE_PHONE_HEIGHT_FRACTION);
}

/**
 * Single source of truth for desktop window placement: min-width
 * clamp, width cap, and centering.
 */
export function resolveWindowGeometry(
  def: WindowDef,
  viewportWidth: number,
  viewportHeight: number,
): WindowGeometry {
  const minW = effectiveMinWidth(def, viewportWidth);
  let width = clampWidth(def.defaultWidth, minW, viewportWidth);

  if (isLandscapePhoneViewport(viewportWidth, viewportHeight)) {
    width = Math.min(width, landscapePhoneWidthCap(viewportWidth));
  }

  const heightCap = isLandscapePhoneViewport(viewportWidth, viewportHeight)
    ? landscapePhoneHeightCap(viewportHeight)
    : undefined;

  const height =
    def.defaultHeight != null && heightCap != null
      ? Math.min(def.defaultHeight, heightCap)
      : (def.defaultHeight ?? null);
  const boxHeight = height ?? MIN_HEIGHT;
  const { x, y } = def.center
    ? centerInWorkArea(viewportWidth, viewportHeight, width, boxHeight)
    : positionNearCenter(viewportWidth, viewportHeight, width, boxHeight, def.id);
  return { x, y, width, height };
}

/**
 * Inline height + min-height for a window: a fixed pixel height, the app default
 * height, or (when content-sized) just a min-height floor.
 */
export function resolveWindowHeightStyle(
  height: number | null,
  defaultHeight: number | undefined,
  minHeight: number | undefined,
): { height?: string; minHeight?: number } {
  return {
    height:
      height != null ? `${height}px` : defaultHeight != null ? `${defaultHeight}px` : undefined,
    minHeight: height == null && minHeight != null ? minHeight : undefined,
  };
}

/** Width to paint in the DOM — uses app default unless the user resized. */
export function resolveLayoutWidth(
  defaultWidth: number,
  state: { width: number; userSized?: boolean },
  minWidth: number,
  viewportWidth: number,
  viewportHeight: number,
): number {
  if (state.userSized) return state.width;
  let width = clampWidth(defaultWidth, minWidth, viewportWidth);
  if (isLandscapePhoneViewport(viewportWidth, viewportHeight)) {
    width = Math.min(width, landscapePhoneWidthCap(viewportWidth));
  }
  return width;
}
