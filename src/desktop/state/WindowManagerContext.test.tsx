import { describe, it, expect, beforeEach } from 'vitest';
import { fireEvent, render, renderHook, screen } from '@testing-library/react';
import { makeWindowDef } from '@test/factories';
import { setViewport } from '@test/helpers';
import { WindowManagerProvider, useWindowManagerContext } from './WindowManagerContext';

const VW = 1024;
const VH = 768;

beforeEach(() => {
  setViewport(VW, VH);
});

describe('WindowManagerProvider', () => {
  it('throws a descriptive error when used without a provider', () => {
    expect(() => renderHook(() => useWindowManagerContext())).toThrow(
      'useWindowManagerContext must be used within WindowManagerProvider',
    );
  });

  it('shares window state updates between consumers of the same provider', () => {
    function OpenButton() {
      const { open } = useWindowManagerContext();
      return <button onClick={() => open('a')}>Open window</button>;
    }

    function WindowStatus() {
      const { windows } = useWindowManagerContext();
      return <div role="status">{windows.a.open ? 'Open' : 'Closed'}</div>;
    }

    render(
      <WindowManagerProvider
        defs={[makeWindowDef({ id: 'a' })]}
        viewportWidth={VW}
        viewportHeight={VH}
      >
        <OpenButton />
        <WindowStatus />
      </WindowManagerProvider>,
    );

    expect(screen.getByRole('status').textContent).toBe('Closed');
    fireEvent.click(screen.getByRole('button', { name: 'Open window' }));
    expect(screen.getByRole('status').textContent).toBe('Open');
  });
});
