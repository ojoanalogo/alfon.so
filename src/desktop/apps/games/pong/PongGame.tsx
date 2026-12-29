import { clamp } from '@desktop/lib/geometry';
import GameShell, { GameOverOverlay } from '../GameShell';
import { drawGameOver, readGamePalette } from '../gamePalette';
import { useAxisGame } from '../useAxisGame';

export const WIDTH = 320;
const HEIGHT = 240;
const PADDLE_W = 64;
const PADDLE_H = 10;
export const BALL = 8;
const TICK_MS = 16;

type GameState = {
  paddleX: number;
  ballX: number;
  ballY: number;
  ballVx: number;
  ballVy: number;
  score: number;
  gameOver: boolean;
};

export function initialState(): GameState {
  return {
    paddleX: WIDTH / 2 - PADDLE_W / 2,
    ballX: WIDTH / 2,
    ballY: HEIGHT / 2,
    ballVx: 2.4,
    ballVy: -2.8,
    score: 0,
    gameOver: false,
  };
}

function drawFrame(canvas: HTMLCanvasElement, game: GameState) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const palette = readGamePalette();

  ctx.fillStyle = palette.canvas;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.strokeStyle = palette.grid;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT / 2);
  ctx.lineTo(WIDTH, HEIGHT / 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = palette.accentAlt;
  ctx.fillRect(game.paddleX, HEIGHT - PADDLE_H - 8, PADDLE_W, PADDLE_H);

  ctx.fillStyle = palette.warning;
  ctx.beginPath();
  ctx.arc(game.ballX, game.ballY, BALL / 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = palette.text;
  ctx.font = '11px ui-monospace, monospace';
  ctx.fillText(`puntos: ${game.score}`, 8, 16);

  if (game.gameOver) {
    drawGameOver(ctx, palette, 'game over');
  }
}

/** Cap horizontal speed: unbounded growth lets long rallies tunnel past the paddle. */
const MAX_BALL_VX = 6;

export function stepGame(prev: GameState, move: number): GameState {
  if (prev.gameOver) return prev;

  const paddleX = clamp(prev.paddleX + move, 0, WIDTH - PADDLE_W);
  let { ballX, ballY, ballVx, ballVy, score } = prev;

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

  const paddleTop = HEIGHT - PADDLE_H - 8;
  if (
    ballVy > 0 &&
    ballY + BALL / 2 >= paddleTop &&
    ballY - BALL / 2 <= paddleTop + PADDLE_H &&
    ballX >= paddleX &&
    ballX <= paddleX + PADDLE_W
  ) {
    ballVy = -Math.abs(ballVy);
    ballY = paddleTop - BALL / 2;
    score += 1;
    ballVx = clamp(ballVx + (ballX - (paddleX + PADDLE_W / 2)) * 0.04, -MAX_BALL_VX, MAX_BALL_VX);
  }

  if (ballY > HEIGHT) {
    return { ...prev, paddleX, gameOver: true };
  }

  return { paddleX, ballX, ballY, ballVx, ballVy, score, gameOver: false };
}

interface PongGameProps {
  active: boolean;
}

const PONG = { id: 'pong', speed: 6, tickMs: TICK_MS, initialState, stepGame, drawFrame };

export default function PongGame({ active }: PongGameProps) {
  const { canvasRef, game, best, restart, over } = useAxisGame(active, PONG);

  return (
    <GameShell
      hint="← → / a d · rebota la pelota"
      score={`puntos: ${game.score}`}
      bestScore={best}
      overlay={<GameOverOverlay show={over} onRestart={restart} />}
    >
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} aria-label="Pong" />
    </GameShell>
  );
}
