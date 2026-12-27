import { useEffect, useRef } from 'react';

/** Canvas ref that redraws whenever `game` changes. `drawFrame` must be stable. */
export function useGameCanvas<State>(
  drawFrame: (canvas: HTMLCanvasElement, game: State) => void,
  game: State,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) drawFrame(canvasRef.current, game);
  }, [drawFrame, game]);

  return canvasRef;
}
