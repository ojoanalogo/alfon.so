import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import WindowTitlebar from './WindowTitlebar';

describe('WindowTitlebar', () => {
  it('calls onMoveStart on pointer down over the drag region', () => {
    const onMoveStart = vi.fn();
    const { container } = render(
      <WindowTitlebar title="t" onMoveStart={onMoveStart} onDoubleClick={vi.fn()} />,
    );

    const drag = container.querySelector('.window-titlebar__drag') as Element;
    fireEvent.pointerDown(drag);

    expect(onMoveStart).toHaveBeenCalledTimes(1);
  });
});
