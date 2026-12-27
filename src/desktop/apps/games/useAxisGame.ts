import { useCallback, useRef, useState } from 'react';
import { useAxisControls } from './useAxisControls';
import { useGameCanvas } from './useGameCanvas';
import { useGameControls } from './useGameControls';
import { useGameHighScore } from './useGameHighScore';
import { useGameLoop } from './useGameLoop';

interface AxisGameConfig<State> {
  id: string;
  /** Pixels moved per tick while an axis key is held. */
  speed: number;
  tickMs: number;
  initialState: () => State;
  stepGame: (prev: State, move: number) => State;
  drawFrame: (canvas: HTMLCanvasElement, game: State) => void;
}

/** Wiring shared by the left/right games (pong, plane, breakout). `config` must be module-level. */
export function useAxisGame<State extends { score: number; gameOver: boolean; won?: boolean }>(
  active: boolean,
  { id, speed, tickMs, initialState, stepGame, drawFrame }: AxisGameConfig<State>,
) {
  const [game, setGame] = useState(initialState);
  const moveRef = useRef(0);
  const over = game.gameOver || Boolean(game.won);
  const canvasRef = useGameCanvas(drawFrame, game);
  const best = useGameHighScore(id, game.score, over);
  useAxisControls(active, moveRef);

  const restart = useCallback(() => {
    moveRef.current = 0;
    setGame(initialState());
  }, [initialState]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') {
        if (over) restart();
        return true;
      }
      if (event.key === 'ArrowLeft' || event.key === 'a') {
        moveRef.current = -speed;
        return true;
      }
      if (event.key === 'ArrowRight' || event.key === 'd') {
        moveRef.current = speed;
        return true;
      }
      return false;
    },
    [over, restart, speed],
  );

  useGameControls(active, handleKeyDown);

  const tick = useCallback(() => {
    setGame((prev) => stepGame(prev, moveRef.current));
  }, [stepGame]);

  useGameLoop(active, tick, tickMs);

  return { canvasRef, game, best, restart, over };
}
