import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { gameHighScoreName, readStorageItem } from '@/lib/storage';
import { useAxisGame } from './useAxisGame';

type GameState = { x: number; score: number; gameOver: boolean; won?: boolean };

const initialState = (): GameState => ({ x: 0, score: 0, gameOver: false });

function renderGame(end: Partial<GameState>) {
  const config = {
    id: 'test',
    speed: 5,
    tickMs: 10,
    initialState,
    drawFrame: () => {},
    stepGame: (prev: GameState, move: number): GameState => {
      const x = prev.x + move;
      return x >= 10 ? { ...prev, x, score: 3, ...end } : { ...prev, x };
    },
  };
  function Game() {
    const { game, best, over } = useAxisGame(true, config);
    return <output>{`x ${game.x} best ${best} over ${over}`}</output>;
  }
  render(<Game />);
}

const status = () => screen.getByRole('status').textContent;
const tick = (count: number) => act(() => vi.advanceTimersByTime(count * 10));

describe('useAxisGame', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('moves while an axis key is held', () => {
    renderGame({ gameOver: true });

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    tick(3);
    fireEvent.keyDown(window, { key: 'd' });
    tick(1);
    fireEvent.keyUp(window, { key: 'd' });
    tick(5);

    expect(status()).toBe('x -10 best 0 over false');
  });

  it.each([{ gameOver: true }, { won: true }])(
    'stores the best score and restarts from the keyboard after %o',
    (end) => {
      renderGame(end);

      fireEvent.keyDown(window, { key: 'ArrowRight' });
      tick(1);
      fireEvent.keyDown(window, { key: 'Enter' });
      expect(status()).toBe('x 5 best 0 over false');

      tick(1);
      expect(status()).toBe('x 10 best 3 over true');
      expect(readStorageItem(gameHighScoreName('test'))).toBe('3');

      fireEvent.keyDown(window, { key: ' ' });
      tick(2);
      expect(status()).toBe('x 0 best 3 over false');
    },
  );
});
