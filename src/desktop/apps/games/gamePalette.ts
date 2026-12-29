/** Theme-aware canvas colors read from CSS custom properties. */
interface GamePalette {
  canvas: string;
  grid: string;
  text: string;
  textMuted: string;
  accent: string;
  accentAlt: string;
  danger: string;
  warning: string;
}

const FALLBACK: GamePalette = {
  canvas: '#18181b',
  grid: '#27272a',
  text: '#fafafa',
  textMuted: '#a1a1aa',
  accent: '#22c55e',
  accentAlt: '#38bdf8',
  danger: '#ef4444',
  warning: '#fbbf24',
};

function readCssVar(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export function readGamePalette(): GamePalette {
  return {
    ...FALLBACK,
    canvas: readCssVar('--color-background', FALLBACK.canvas),
    grid: readCssVar('--color-hairline', FALLBACK.grid),
    text: readCssVar('--color-primary', FALLBACK.text),
    textMuted: readCssVar('--color-muted', FALLBACK.textMuted),
  };
}

export function drawGrid(ctx: CanvasRenderingContext2D, cols: number, rows: number, cell: number) {
  for (let x = 0; x <= cols; x++) {
    ctx.beginPath();
    ctx.moveTo(x * cell, 0);
    ctx.lineTo(x * cell, rows * cell);
    ctx.stroke();
  }
  for (let y = 0; y <= rows; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * cell);
    ctx.lineTo(cols * cell, y * cell);
    ctx.stroke();
  }
}

export function drawGameOver(
  ctx: CanvasRenderingContext2D,
  palette: GamePalette,
  title: string,
  score?: number,
) {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = palette.canvas;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 1;
  ctx.fillStyle = palette.text;
  ctx.font = 'bold 14px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, width / 2, height / 2 - 8);
  ctx.font = '11px ui-monospace, monospace';
  if (score != null) ctx.fillText(`puntuación: ${score}`, width / 2, height / 2 + 12);
  ctx.fillText('espacio para reiniciar', width / 2, height / 2 + (score == null ? 12 : 28));
  ctx.textAlign = 'left';
}
