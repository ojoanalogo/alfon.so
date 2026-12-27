import { useCallback, useRef, useState } from 'react';
import GameShell, { GameOverOverlay } from '../GameShell';
import { drawGameOver, drawGrid, readGamePalette } from '../gamePalette';
import { useGameHighScore } from '../useGameHighScore';
import { useGameCanvas } from '../useGameCanvas';
import { useGameControls } from '../useGameControls';
import { useGameLoop } from '../useGameLoop';
import {
  CELL,
  COLS,
  KEY_TO_DIRECTION,
  OPPOSITE,
  ROWS,
  TICK_MS,
  initialState,
  stepGame,
  type GameState,
} from './snakeLogic';

function tickMsForScore(score: number): number {
  return Math.max(55, TICK_MS - Math.floor(score / 3) * 10);
}

function drawFrame(canvas: HTMLCanvasElement, game: GameState) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const palette = readGamePalette();

  ctx.fillStyle = palette.canvas;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = palette.grid;
  drawGrid(ctx, COLS, ROWS, CELL);

  if (game.food) {
    ctx.fillStyle = palette.danger;
    ctx.fillRect(game.food.x * CELL + 2, game.food.y * CELL + 2, CELL - 4, CELL - 4);
  }

  game.snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? palette.accent : '#16a34a';
    ctx.fillRect(segment.x * CELL + 1, segment.y * CELL + 1, CELL - 2, CELL - 2);
  });

  if (game.gameOver || game.won) {
    drawGameOver(ctx, palette, game.won ? '¡ganaste!' : 'game over', game.score);
  }
}

interface SnakeGameProps {
  active: boolean;
}

export default function SnakeGame({ active }: SnakeGameProps) {
  const [game, setGame] = useState(initialState);
  const canvasRef = useGameCanvas(drawFrame, game);
  const pendingRef = useRef(game.direction);
  const best = useGameHighScore('snake', game.score, game.gameOver || game.won);

  const restart = useCallback(() => {
    const next = initialState();
    pendingRef.current = next.direction;
    setGame(next);
  }, []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') {
        if (game.gameOver || game.won) restart();
        return true;
      }

      const next = KEY_TO_DIRECTION[event.key];
      if (!next) return false;
      if (OPPOSITE[next] === game.direction) return true;
      pendingRef.current = next;
      return true;
    },
    [game.direction, game.gameOver, game.won, restart],
  );

  useGameControls(active, handleKeyDown);

  const tick = useCallback(() => {
    setGame((prev) => stepGame(prev, pendingRef.current));
  }, []);

  useGameLoop(active, tick, tickMsForScore(game.score));

  return (
    <GameShell
      hint="flechas / wasd · espacio reinicia"
      score={`puntos: ${game.score}`}
      bestScore={best}
      overlay={<GameOverOverlay show={game.gameOver || game.won} onRestart={restart} />}
    >
      <canvas ref={canvasRef} width={COLS * CELL} height={ROWS * CELL} aria-label="Snake" />
    </GameShell>
  );
}
