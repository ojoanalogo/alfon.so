import { render, screen, fireEvent } from '@testing-library/react';
import { STORAGE } from '@/lib/storage';
import { describe, it, expect } from 'vitest';
import { ThemeProvider } from '@desktop/state/ThemeContext';
import ThemeSegmentedControl from './ThemeSegmentedControl';

function renderControl() {
  return render(
    <ThemeProvider>
      <ThemeSegmentedControl />
    </ThemeProvider>,
  );
}

describe('ThemeSegmentedControl', () => {
  it('selects "Sistema" by default (no stored preference)', () => {
    renderControl();

    const system = screen.getByText('Sistema').closest('button');
    expect(system?.getAttribute('aria-pressed')).toBe('true');
    const dark = screen.getByText('Oscuro').closest('button');
    expect(dark?.getAttribute('aria-pressed')).toBe('false');
  });

  it('picking "Oscuro" calls setTheme → persists dark + moves the pressed state', () => {
    renderControl();

    fireEvent.click(screen.getByText('Oscuro'));

    expect(localStorage.getItem(STORAGE.theme)).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(screen.getByText('Oscuro').closest('button')?.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('Sistema').closest('button')?.getAttribute('aria-pressed')).toBe(
      'false',
    );
  });

  it('picking "Claro" persists light and removes the dark class', () => {
    renderControl();

    fireEvent.click(screen.getByText('Oscuro'));
    fireEvent.click(screen.getByText('Claro'));

    expect(localStorage.getItem(STORAGE.theme)).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(screen.getByText('Claro').closest('button')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('picking "Sistema" clears the stored preference', () => {
    renderControl();

    fireEvent.click(screen.getByText('Oscuro'));
    expect(localStorage.getItem(STORAGE.theme)).toBe('dark');

    fireEvent.click(screen.getByText('Sistema'));
    expect(localStorage.getItem(STORAGE.theme)).toBeNull();
    expect(screen.getByText('Sistema').closest('button')?.getAttribute('aria-pressed')).toBe(
      'true',
    );
  });
});
