// Shared test helpers. Import via the `@test/` alias, e.g.
//   import { setViewport, flushFrame } from '@test/helpers';

/** Pin jsdom's reported viewport (defaults to 1024x768). */
export function setViewport(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', { value: width, configurable: true, writable: true });
  Object.defineProperty(window, 'innerHeight', {
    value: height,
    configurable: true,
    writable: true,
  });
}

/** Pin only the viewport width, leaving the current height. */
export function setViewportWidth(width: number) {
  setViewport(width, window.innerHeight);
}

/** Resolve after one animation frame (lets a queued rAF callback run). */
export const flushFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
