import { renderHook, act } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, it, expect } from 'vitest';
import { ExplorerViewProvider, useExplorerView } from './ExplorerViewContext';
import type { ExplorerViewMode } from './types';

function makeWrapper(defaultMode?: ExplorerViewMode) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <ExplorerViewProvider defaultMode={defaultMode}>{children}</ExplorerViewProvider>;
  };
}

describe('ExplorerViewProvider / useExplorerView', () => {
  it('defaults to grid mode when no defaultMode is provided', () => {
    const { result } = renderHook(() => useExplorerView(), { wrapper: makeWrapper() });
    expect(result.current.mode).toBe('grid');
  });

  it('honors an explicit defaultMode of "list"', () => {
    const { result } = renderHook(() => useExplorerView(), { wrapper: makeWrapper('list') });
    expect(result.current.mode).toBe('list');
  });

  it('supports repeated mode switches and stays in sync', () => {
    const { result } = renderHook(() => useExplorerView(), { wrapper: makeWrapper() });

    act(() => result.current.setMode('list'));
    expect(result.current.mode).toBe('list');

    act(() => result.current.setMode('grid'));
    expect(result.current.mode).toBe('grid');

    act(() => result.current.setMode('list'));
    expect(result.current.mode).toBe('list');
  });

  it('keeps the context value referentially stable when mode is unchanged', () => {
    const { result, rerender } = renderHook(() => useExplorerView(), { wrapper: makeWrapper() });
    const first = result.current;

    rerender();

    // useMemo keyed on `mode` should return the same object across re-renders.
    expect(result.current).toBe(first);
  });

  it('throws when used outside of a provider', () => {
    expect(() => renderHook(() => useExplorerView())).toThrow(
      'useExplorerView must be used within ExplorerViewProvider',
    );
  });

  it('isolates state between separate provider instances', () => {
    const a = renderHook(() => useExplorerView(), { wrapper: makeWrapper('grid') });
    const b = renderHook(() => useExplorerView(), { wrapper: makeWrapper('list') });

    act(() => a.result.current.setMode('list'));

    expect(a.result.current.mode).toBe('list');
    // Mutating provider A must not bleed into provider B.
    expect(b.result.current.mode).toBe('list');

    act(() => b.result.current.setMode('grid'));
    expect(b.result.current.mode).toBe('grid');
    expect(a.result.current.mode).toBe('list');
  });
});
