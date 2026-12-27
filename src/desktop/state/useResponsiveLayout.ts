import { useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import type { WindowManager } from './useWindowManager';

export function useResponsiveLayout(
  wm: WindowManager,
  viewport: { width: number; height: number },
): { openWindow: (id: string) => void } {
  const { relayoutToViewport } = wm;
  const [layoutEpoch, setLayoutEpoch] = useState(0);

  useEffect(() => {
    function bumpLayout() {
      setLayoutEpoch((epoch) => epoch + 1);
    }
    // One more pass after the first paint when innerWidth/Height are reliable.
    const frame = requestAnimationFrame(bumpLayout);
    void document.fonts?.ready.then(bumpLayout);
    return () => cancelAnimationFrame(frame);
  }, []);

  function openWindow(id: string) {
    // `wm.open` already resolves the declared default geometry on a fresh open
    // (and preserves a minimized window's geometry on restore), so no second
    // layout pass is needed here.
    flushSync(() => {
      wm.open(id);
    });
  }

  // Reposition closed windows; open centered windows settle themselves via
  // useWindowCenterLayout from their measured box.
  useLayoutEffect(() => {
    // Skip until the browser reports a real viewport: innerWidth/Height can be 0
    // on the first layout pass.
    if (window.innerWidth <= 0 || window.innerHeight <= 0) return;
    relayoutToViewport(window.innerWidth, window.innerHeight);
  }, [relayoutToViewport, viewport.width, viewport.height, layoutEpoch]);

  return { openWindow };
}
