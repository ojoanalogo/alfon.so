import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import snakeApp from './index';
import { makeAppContext, makeWindowChromeProps, makeWindowState } from '@test/factories';

describe('snake app definition', () => {
  it('renders the game body once the window is open', async () => {
    const win = makeWindowChromeProps({ state: makeWindowState({ id: 'snake', open: true }) });
    render(snakeApp.render(makeAppContext(), win));
    // The canvas carries a stable aria-label; the hint copy is localizable.
    expect(await screen.findByLabelText(/snake/i, {}, { timeout: 15000 })).toBeTruthy();
  }, 20000);
});
