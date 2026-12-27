import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import WindowControls from './WindowControls';

describe('WindowControls', () => {
  it('renders three control buttons inside a labelled group', () => {
    const { container } = render(
      <WindowControls onClose={vi.fn()} onMinimize={vi.fn()} onToggleMaximize={vi.fn()} />,
    );

    const group = container.querySelector('[role="group"]');
    expect(group).toBeTruthy();
    expect(group?.getAttribute('aria-label')).toBe('Controles de ventana');

    const buttons = container.querySelectorAll('button');
    expect(buttons.length).toBe(3);
    buttons.forEach((btn) => expect(btn.getAttribute('type')).toBe('button'));
  });

  it('stops pointerdown propagation so the drag region is not triggered', () => {
    render(
      <div
        onPointerDown={() => {
          throw new Error('parent pointerDown should not be reached');
        }}
      >
        <WindowControls onClose={vi.fn()} onMinimize={vi.fn()} onToggleMaximize={vi.fn()} />
      </div>,
    );

    // If stopPropagation were missing, the parent handler would throw.
    expect(() => fireEvent.pointerDown(screen.getByLabelText('Cerrar ventana'))).not.toThrow();
  });
});
