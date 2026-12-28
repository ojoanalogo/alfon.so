import { expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { makeAppContext, makeWindowChromeProps } from '@test/factories';
import settingsApp from './index';

vi.mock('./AppearanceSection', () => ({ default: () => null }));

it('names the appearance section after its heading', () => {
  render(settingsApp.render(makeAppContext(), makeWindowChromeProps()));
  expect(screen.getByRole('region', { name: 'Apariencia' })).toBeTruthy();
});
