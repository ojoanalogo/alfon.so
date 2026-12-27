import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import Dialog from './Dialog';
import { EDGE_MARGIN } from '../lib/layoutConstants';

describe('Dialog', () => {
  function setup(props: Partial<React.ComponentProps<typeof Dialog>> = {}) {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    const utils = render(
      <Dialog
        title="Eliminar nota"
        confirmLabel="Eliminar"
        onConfirm={onConfirm}
        onClose={onClose}
        {...props}
      >
        <p>¿Eliminar esta nota?</p>
      </Dialog>,
    );
    return { onClose, onConfirm, ...utils };
  }

  it('renders the title, body, and confirm/cancel buttons', () => {
    setup();
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByText('Eliminar nota')).toBeTruthy();
    expect(screen.getByText('¿Eliminar esta nota?')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Eliminar' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeTruthy();
  });

  it('focuses the first actionable control (the close button) on mount', () => {
    setup();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cerrar' }));
  });

  it('returns focus to the triggering control when it closes', () => {
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    const { unmount } = setup();
    expect(document.activeElement).not.toBe(trigger);

    unmount();
    expect(document.activeElement).toBe(trigger);
    trigger.remove();
  });

  it('fires onConfirm then onClose when the confirm button is clicked', () => {
    const { onConfirm, onClose } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('fires only onClose when cancelled', () => {
    const { onConfirm, onClose } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('fires onClose via the × close button', () => {
    const { onClose } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape', () => {
    const { onClose } = setup();
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('starts centered (no inline position) until dragged, then pins to a clamped pixel position', () => {
    setup();
    const dialog = screen.getByRole('dialog');
    expect(dialog.style.left).toBe('');
    expect(dialog.className).toContain('left-1/2');

    // Give the dialog a measurable box so the drag math has real dimensions.
    dialog.getBoundingClientRect = () =>
      ({
        left: 300,
        top: 200,
        width: 360,
        height: 200,
        right: 660,
        bottom: 400,
        x: 300,
        y: 200,
        toJSON: () => ({}),
      }) as DOMRect;

    const titlebar = document.querySelector('[data-dialog-titlebar]') as HTMLElement;
    fireEvent.pointerDown(titlebar, { button: 0, pointerId: 1, clientX: 320, clientY: 210 });

    // Drag far up-left: clientX/Y - grab offset would be negative, so it clamps to EDGE_MARGIN.
    act(() => {
      const evt = new Event('pointermove') as PointerEvent;
      Object.assign(evt, { pointerId: 1, clientX: -100, clientY: -100 });
      window.dispatchEvent(evt);
    });

    expect(dialog.style.left).toBe(`${EDGE_MARGIN}px`);
    expect(dialog.style.top).toBe(`${EDGE_MARGIN}px`);
    expect(dialog.className).not.toContain('left-1/2');
  });

  it('ignores a non-left-button drag start', () => {
    setup();
    const dialog = screen.getByRole('dialog');
    const titlebar = document.querySelector('[data-dialog-titlebar]') as HTMLElement;
    fireEvent.pointerDown(titlebar, { button: 2, pointerId: 1, clientX: 10, clientY: 10 });
    act(() => {
      const evt = new Event('pointermove') as PointerEvent;
      Object.assign(evt, { pointerId: 1, clientX: 500, clientY: 500 });
      window.dispatchEvent(evt);
    });
    // Still centered — the right-click never armed a drag.
    expect(dialog.style.left).toBe('');
  });
});
