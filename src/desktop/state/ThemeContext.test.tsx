import { renderHook, act, render } from '@testing-library/react';
import { STORAGE } from '@/lib/storage';
import { THEME_CHANGE } from '@/lib/theme';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { ThemeProvider, useTheme } from './ThemeContext';

function wrapper({ children }: { children: React.ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ThemeProvider + useTheme', () => {
  it('throws when useTheme is used outside the provider', () => {
    expect(() => renderHook(() => useTheme())).toThrow(
      'useTheme must be used within ThemeProvider',
    );
  });

  it('reflects a stored dark preference', () => {
    localStorage.setItem(STORAGE.theme, 'dark');
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current.preference).toBe('dark');
    expect(result.current.theme).toBe('dark');
    expect(result.current.isDark).toBe(true);
  });

  it('resolves system preference to dark when the OS prefers dark', () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener() {},
      removeEventListener() {},
    }));
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current.preference).toBe('system');
    expect(result.current.theme).toBe('dark');
    expect(result.current.isDark).toBe(true);
  });

  it('setTheme("dark") switches from light and persists the override', () => {
    localStorage.setItem(STORAGE.theme, 'light');
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current.theme).toBe('light');

    act(() => {
      result.current.setTheme('dark');
    });

    expect(result.current.theme).toBe('dark');
    expect(result.current.preference).toBe('dark');
    expect(result.current.isDark).toBe(true);
    expect(localStorage.getItem(STORAGE.theme)).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('re-syncs every consumer when a theme-change event fires', () => {
    localStorage.setItem(STORAGE.theme, 'light');

    function Consumer({ id }: { id: string }) {
      const { theme } = useTheme();
      return <span data-testid={id}>{theme}</span>;
    }

    const { getByTestId } = render(
      <ThemeProvider>
        <Consumer id="a" />
        <Consumer id="b" />
      </ThemeProvider>,
    );

    expect(getByTestId('a').textContent).toBe('light');
    expect(getByTestId('b').textContent).toBe('light');

    // Simulate an out-of-React theme change (e.g. the Astro header toggle):
    // flip storage, then broadcast the sync event the provider listens for.
    act(() => {
      localStorage.setItem(STORAGE.theme, 'dark');
      window.dispatchEvent(new Event(THEME_CHANGE));
    });

    expect(getByTestId('a').textContent).toBe('dark');
    expect(getByTestId('b').textContent).toBe('dark');
  });
});
