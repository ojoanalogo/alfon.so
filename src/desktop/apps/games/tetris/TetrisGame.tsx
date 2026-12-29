import { useCallback, useState } from 'react';
import GameShell, { GameOverOverlay } from '../GameShell';
import { drawGameOver, drawGrid, readGamePalette } from '../gamePalette';
import { useGameHighScore } from '../useGameHighScore';
import { useGameCanvas } from '../useGameCanvas';
import { useGameControls } from '../useGameControls';
import { useGameLoop } from '../useGameLoop';
import {
  CELL,
  COLS,
  ROWS,
  hardDrop,
  initialState,
  moveHorizontal,
  rotate,
  tickDown,
  tickMsForLines,
  cellAt,
  type GameState,
} from './tetrisLogic';

const CELL_COLORS = [
  '',
  '#38bdf8',
  '#facc15',
  '#c084fc',
  '#4ade80',
  '#f87171',
  '#60a5fa',
  '#fb923c',
];

function drawFrame(canvas: HTMLCanvasElement, game: GameState) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const palette = readGamePalette();

  ctx.fillStyle = palette.canvas;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const cell = cellAt(game, col, row);
      if (!cell) continue;
      ctx.fillStyle = CELL_COLORS[cell];
      ctx.fillRect(col * CELL + 1, row * CELL + 1, CELL - 2, CELL - 2);
    }
  }

  ctx.strokeStyle = palette.grid;
  drawGrid(ctx, COLS, ROWS, CELL);

  if (game.gameOver) {
    drawGameOver(ctx, palette, 'game over', game.score);
  }
}

interface TetrisGameProps {
  active: boolean;
}

export default function TetrisGame({ active }: TetrisGameProps) {
  const [game, setGame] = useState(initialState);
  const canvasRef = useGameCanvas(drawFrame, game);
  const best = useGameHighScore('tetris', game.score, game.gameOver);

  const restart = useCallback(() => setGame(initialState()), []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') {
        if (game.gameOver) restart();
        else setGame(hardDrop);
        return true;
      }
      if (game.gameOver) return false;
      if (event.key === 'ArrowLeft' || event.key === 'a') {
        setGame((prev) => moveHorizontal(prev, -1));
        return true;
      }
      if (event.key === 'ArrowRight' || event.key === 'd') {
        setGame((prev) => moveHorizontal(prev, 1));
        return true;
      }
      if (event.key === 'ArrowUp' || event.key === 'w') {
        setGame(rotate);
        return true;
      }
      if (event.key === 'ArrowDown' || event.key === 's') {
        setGame(tickDown);
        return true;
      }
      return false;
    },
    [game.gameOver, restart],
  );

  useGameControls(active, handleKeyDown);

  const tick = useCallback(() => setGame(tickDown), []);

  useGameLoop(active, tick, tickMsForLines(game.lines));

  return (
    <GameShell
      hint="← → mover · ↑ girar · ↓ bajar · espacio soltar"
      score={`puntos: ${game.score}`}
      bestScore={best}
      overlay={<GameOverOverlay show={game.gameOver} onRestart={restart} />}
    >
      <canvas ref={canvasRef} width={COLS * CELL} height={ROWS * CELL} aria-label="Tetris" />
    </GameShell>
  );
}
