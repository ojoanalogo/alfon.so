import { clamp } from '@desktop/lib/geometry';
import GameShell, { GameOverOverlay } from '../GameShell';
import { drawGameOver, readGamePalette } from '../gamePalette';
import { useAxisGame } from '../useAxisGame';

export const WIDTH = 320;
const HEIGHT = 280;
const PADDLE_W = 56;
const PADDLE_H = 8;
export const BALL = 7;
const BRICK_ROWS = 5;
const BRICK_COLS = 8;
export const BRICK_W = 36;
const BRICK_H = 12;
const BRICK_GAP = 4;
export const BRICK_OFFSET_X = 8;
export const BRICK_OFFSET_Y = 28;
const TICK_MS = 16;

const BRICK_COLORS = ['#f87171', '#fb923c', '#facc15', '#4ade80', '#38bdf8'];

/** Cap horizontal speed: unbounded growth lets long rallies tunnel past the paddle. */
const MAX_BALL_VX = 6;

type GameState = {
  paddleX: number;
  ballX: number;
  ballY: number;
  ballVx: number;
  ballVy: number;
  bricks: boolean[][];
  score: number;
  won: boolean;
  gameOver: boolean;
};

function createBricks(): boolean[][] {
  return Array.from({ length: BRICK_ROWS }, () => Array.from({ length: BRICK_COLS }, () => true));
}

export function initialState(): GameState {
  return {
    paddleX: WIDTH / 2 - PADDLE_W / 2,
    ballX: WIDTH / 2,
    ballY: HEIGHT - 40,
    ballVx: 2.2,
    ballVy: -2.6,
    bricks: createBricks(),
    score: 0,
    won: false,
    gameOver: false,
  };
}

function remainingBricks(bricks: boolean[][]) {
  return bricks.flat().filter(Boolean).length;
}

function drawFrame(canvas: HTMLCanvasElement, game: GameState) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const palette = readGamePalette();

  ctx.fillStyle = palette.canvas;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  game.bricks.forEach((row, rowIndex) => {
    row.forEach((alive, colIndex) => {
      if (!alive) return;
      const x = BRICK_OFFSET_X + colIndex * (BRICK_W + BRICK_GAP);
      const y = BRICK_OFFSET_Y + rowIndex * (BRICK_H + BRICK_GAP);
      ctx.fillStyle = BRICK_COLORS[rowIndex % BRICK_COLORS.length];
      ctx.fillRect(x, y, BRICK_W, BRICK_H);
    });
  });

  ctx.fillStyle = palette.accentAlt;
  ctx.fillRect(game.paddleX, HEIGHT - PADDLE_H - 10, PADDLE_W, PADDLE_H);

  ctx.fillStyle = palette.text;
  ctx.beginPath();
  ctx.arc(game.ballX, game.ballY, BALL / 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '11px ui-monospace, monospace';
  ctx.fillText(`puntos: ${game.score}`, 8, 16);

  if (game.won || game.gameOver) {
    drawGameOver(ctx, palette, game.won ? '¡ganaste!' : 'game over');
  }
}

export function stepGame(prev: GameState, move: number): GameState {
  if (prev.gameOver || prev.won) return prev;

  const paddleX = clamp(prev.paddleX + move, 0, WIDTH - PADDLE_W);
  let { ballX, ballY, ballVx, ballVy, score, bricks } = prev;

  ballX += ballVx;
  ballY += ballVy;

  // Reflect off walls direction-deterministically and clamp back inside, so a
  // frame that overshoots the edge can't flip velocity every tick (sticky-wall jitter).
  if (ballX <= BALL / 2) {
    ballX = BALL / 2;
    ballVx = Math.abs(ballVx);
  } else if (ballX >= WIDTH - BALL / 2) {
    ballX = WIDTH - BALL / 2;
    ballVx = -Math.abs(ballVx);
  }
  if (ballY <= BALL / 2) {
    ballY = BALL / 2;
    ballVy = Math.abs(ballVy);
  }

  const paddleTop = HEIGHT - PADDLE_H - 10;
  if (
    ballVy > 0 &&
    ballY + BALL / 2 >= paddleTop &&
    ballY - BALL / 2 <= paddleTop + PADDLE_H &&
    ballX >= paddleX &&
    ballX <= paddleX + PADDLE_W
  ) {
    ballVy = -Math.abs(ballVy);
    ballY = paddleTop - BALL / 2;
    ballVx = clamp(ballVx + (ballX - (paddleX + PADDLE_W / 2)) * 0.05, -MAX_BALL_VX, MAX_BALL_VX);
  }

  bricks = bricks.map((row) => [...row]);
  // Destroy every brick the ball overlaps this tick, but reflect vertical velocity
  // exactly once. Flipping per-brick let an even number of hits cancel out, so the
  // ball tunnelled straight through clusters while still scoring.
  let brickHit = false;
  for (let row = 0; row < BRICK_ROWS; row++) {
    for (let col = 0; col < BRICK_COLS; col++) {
      if (!bricks[row][col]) continue;
      const x = BRICK_OFFSET_X + col * (BRICK_W + BRICK_GAP);
      const y = BRICK_OFFSET_Y + row * (BRICK_H + BRICK_GAP);
      if (
        ballX + BALL / 2 >= x &&
        ballX - BALL / 2 <= x + BRICK_W &&
        ballY + BALL / 2 >= y &&
        ballY - BALL / 2 <= y + BRICK_H
      ) {
        bricks[row][col] = false;
        score += 10;
        brickHit = true;
      }
    }
  }
  if (brickHit) ballVy *= -1;

  if (ballY > HEIGHT) {
    return { ...prev, paddleX, gameOver: true };
  }

  const won = remainingBricks(bricks) === 0;
  return { paddleX, ballX, ballY, ballVx, ballVy, bricks, score, won, gameOver: false };
}

interface BreakoutGameProps {
  active: boolean;
}

const BREAKOUT = { id: 'breakout', speed: 5, tickMs: TICK_MS, initialState, stepGame, drawFrame };

export default function BreakoutGame({ active }: BreakoutGameProps) {
  const { canvasRef, game, best, restart, over } = useAxisGame(active, BREAKOUT);

  return (
    <GameShell
      hint="← → / a d · rompe los bloques"
      score={`puntos: ${game.score}`}
      bestScore={best}
      overlay={<GameOverOverlay show={over} onRestart={restart} />}
    >
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} aria-label="Breakout" />
    </GameShell>
  );
}
