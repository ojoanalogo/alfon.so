import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, fireEvent, render } from '@testing-library/react';
import AsteroidsGame from './AsteroidsGame';
import * as logic from './asteroidsLogic';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('passes every shot and thrust press to the game', () => {
  const step = vi.spyOn(logic, 'stepGame').mockImplementation((prev) => ({ ...prev }));
  render(<AsteroidsGame active />);
  const tick = () => act(() => vi.advanceTimersByTime(logic.TICK_MS));

  for (let press = 0; press < 3; press += 1) {
    step.mockClear();
    fireEvent.keyDown(window, { key: ' ' });
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    tick();
    tick();

    const inputs = step.mock.calls.map(([, input]) => input);
    expect(inputs[0]).toMatchObject({ fire: true, thrust: true });
    expect(inputs.at(-1)).toMatchObject({ fire: false, thrust: false });
  }
});
