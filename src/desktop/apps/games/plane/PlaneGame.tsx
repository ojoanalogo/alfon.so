import GameShell, { GameOverOverlay } from '../GameShell';
import { drawGameOver, readGamePalette } from '../gamePalette';
import { useAxisGame } from '../useAxisGame';
import {
  HEIGHT,
  PLANE_H,
  PLANE_W,
  TICK_MS,
  WIDTH,
  initialState,
  stepGame,
  type GameState,
} from './planeLogic';

function drawFrame(canvas: HTMLCanvasElement, game: GameState) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const palette = readGamePalette();

  ctx.fillStyle = palette.canvas;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = 'rgb(255 255 255 / 0.08)';
  for (let i = 0; i < 6; i++) {
    const y = ((game.tick * 0.6 + i * 70) % (HEIGHT + 40)) - 20;
    ctx.fillRect(20 + i * 48, y, 24, 4);
  }

  game.obstacles.forEach((obstacle) => {
    ctx.fillStyle = palette.textMuted;
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
    ctx.fillStyle = palette.grid;
    ctx.fillRect(obstacle.x + 4, obstacle.y + 4, obstacle.w - 8, obstacle.h - 8);
  });

  const planeY = HEIGHT - PLANE_H - 16;
  ctx.fillStyle = palette.accentAlt;
  ctx.beginPath();
  ctx.moveTo(game.planeX + PLANE_W / 2, planeY);
  ctx.lineTo(game.planeX, planeY + PLANE_H);
  ctx.lineTo(game.planeX + PLANE_W, planeY + PLANE_H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(game.planeX + PLANE_W / 2 - 3, planeY + 6, 6, 8);

  ctx.fillStyle = palette.text;
  ctx.font = '11px ui-monospace, monospace';
  ctx.fillText(`puntos: ${game.score}`, 8, 16);

  if (game.gameOver) {
    drawGameOver(ctx, palette, 'game over');
  }
}

interface PlaneGameProps {
  active: boolean;
}

const PLANE = { id: 'plane', speed: 5, tickMs: TICK_MS, initialState, stepGame, drawFrame };

export default function PlaneGame({ active }: PlaneGameProps) {
  const { canvasRef, game, best, restart, over } = useAxisGame(active, PLANE);

  return (
    <GameShell
      hint="← → / a d · esquiva obstáculos"
      score={`puntos: ${game.score}`}
      bestScore={best}
      overlay={<GameOverOverlay show={over} onRestart={restart} />}
    >
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} aria-label="Plane" />
    </GameShell>
  );
}
