import { expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { applyThemePreference } from '@/lib/theme';
import { useGameCanvas } from './useGameCanvas';

it('redraws a paused game when the theme changes', () => {
  const themes: boolean[] = [];
  const drawFrame = vi.fn(() => {
    themes.push(document.documentElement.classList.contains('dark'));
  });
  const game = { score: 0 };
  function Game() {
    return <canvas ref={useGameCanvas(drawFrame, game)} />;
  }
  const { unmount } = render(<Game />);

  applyThemePreference('dark');
  expect(themes).toEqual([false, true]);

  unmount();
  applyThemePreference('light');
  expect(drawFrame).toHaveBeenCalledTimes(2);
});
