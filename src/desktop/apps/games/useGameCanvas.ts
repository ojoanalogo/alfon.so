import { useEffect, useRef } from 'react';
import { THEME_CHANGE } from '@/lib/theme';

/** Canvas ref that redraws whenever `game` or the theme changes. `drawFrame` must be stable. */
export function useGameCanvas<State>(
  drawFrame: (canvas: HTMLCanvasElement, game: State) => void,
  game: State,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    function draw() {
      if (canvasRef.current) drawFrame(canvasRef.current, game);
    }
    draw();
    window.addEventListener(THEME_CHANGE, draw);
    return () => window.removeEventListener(THEME_CHANGE, draw);
  }, [drawFrame, game]);

  return canvasRef;
}
