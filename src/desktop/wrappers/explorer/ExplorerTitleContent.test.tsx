import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ExplorerTitleContent from './ExplorerTitleContent';
import { ExplorerViewProvider } from './ExplorerViewContext';

function renderTitle(title = 'Title Text') {
  return render(
    <ExplorerViewProvider>
      <ExplorerTitleContent title={title} />
    </ExplorerViewProvider>,
  );
}

describe('ExplorerTitleContent', () => {
  it('renders the title text', () => {
    renderTitle('Documents');
    expect(screen.getByText('Documents')).toBeTruthy();
  });

  it('updates the pressed state when a layout button is clicked (setMode wired)', () => {
    renderTitle();
    fireEvent.click(screen.getByTitle('Vista de lista'));
    expect(screen.getByTitle('Vista de lista').getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByTitle('Vista de iconos').getAttribute('aria-pressed')).toBe('false');
  });

  it('stops pointerdown propagation on the switcher wrapper so titlebar drag is not triggered', () => {
    const { container } = renderTitle();
    // Simulate a pointerdown bubbling from a button; assert it does not reach an
    // ancestor listener placed above the rendered fragment.
    let reachedAncestor = false;
    const onAncestorPointerDown = () => {
      reachedAncestor = true;
    };
    const outer = container.parentElement as HTMLElement;
    outer.addEventListener('pointerdown', onAncestorPointerDown);

    fireEvent.pointerDown(screen.getByTitle('Vista de lista'));
    expect(reachedAncestor).toBe(false);

    outer.removeEventListener('pointerdown', onAncestorPointerDown);
  });
});
