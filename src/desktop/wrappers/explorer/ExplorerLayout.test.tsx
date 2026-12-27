import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ExplorerLayout from './ExplorerLayout';
import { ExplorerViewProvider } from './ExplorerViewContext';
import type { ListItem } from './types';
import type { ExplorerViewMode } from './types';

function renderLayout(
  items: ListItem[],
  onActivate: (id: string) => void,
  mode: ExplorerViewMode = 'grid',
) {
  return render(
    <ExplorerViewProvider defaultMode={mode}>
      <ExplorerLayout items={items} onActivate={onActivate} />
    </ExplorerViewProvider>,
  );
}

describe('ExplorerLayout', () => {
  it('renders the grid layout when mode is grid', () => {
    const items: ListItem[] = [
      { id: 'a', label: 'Alpha' },
      { id: 'b', label: 'Beta' },
    ];
    const { container } = renderLayout(items, vi.fn(), 'grid');

    // Grid layout uses the auto-fill grid container (role="list" on a div).
    expect(container.querySelector('div[role="list"].grid')).toBeTruthy();
    // No list header ("Nombre" column) is rendered in grid mode.
    expect(screen.queryByText('Nombre')).toBeNull();
    expect(screen.getByText('Alpha')).toBeTruthy();
    expect(screen.getByText('Beta')).toBeTruthy();
  });

  it('renders the list layout with header when mode is list', () => {
    const items: ListItem[] = [
      { id: 'a', label: 'Alpha', kind: 'PDF' },
      { id: 'b', label: 'Beta', kind: 'Carpeta' },
    ];
    const { container } = renderLayout(items, vi.fn(), 'list');

    // FolderList renders an <ul class="folder-list"> with the header columns.
    expect(container.querySelector('ul.folder-list')).toBeTruthy();
    expect(screen.getByText('Nombre')).toBeTruthy();
    expect(screen.getByText('Tipo')).toBeTruthy();
    expect(screen.getByText('Tamaño')).toBeTruthy();
    // No grid layout container (the auto-fill grid div) in list mode.
    expect(container.querySelector('div[role="list"].grid')).toBeNull();
  });

  it('renders items in the given order', () => {
    const items: ListItem[] = [
      { id: 'z', label: 'Zebra' },
      { id: 'a', label: 'Apple' },
      { id: 'm', label: 'Mango' },
    ];
    const { container } = renderLayout(items, vi.fn(), 'list');

    // The header <li> has no .text-primary label span; data rows do.
    const rowLabels = Array.from(
      container.querySelectorAll('ul.folder-list > li span.text-primary'),
    ).map((span) => (span.textContent ?? '').trim());
    expect(rowLabels).toEqual(['Zebra', 'Apple', 'Mango']);
  });

  it('renders grid tiles in the given order', () => {
    const items: ListItem[] = [
      { id: 'z', label: 'Zebra' },
      { id: 'a', label: 'Apple' },
      { id: 'm', label: 'Mango' },
    ];
    renderLayout(items, vi.fn(), 'grid');

    const tileLabels = screen.getAllByRole('button').map((tile) => tile.textContent?.trim());
    expect(tileLabels).toEqual(['Zebra', 'Apple', 'Mango']);
  });

  describe('activation', () => {
    it('calls onActivate with the item id when an enabled list row is clicked', () => {
      const onActivate = vi.fn();
      const items: ListItem[] = [
        { id: 'a', label: 'Alpha', kind: 'PDF' },
        { id: 'b', label: 'Beta', kind: 'PDF' },
      ];
      renderLayout(items, onActivate, 'list');

      fireEvent.click(screen.getByText('Alpha'));
      expect(onActivate).toHaveBeenCalledTimes(1);
      expect(onActivate).toHaveBeenCalledWith('a');
    });

    it('calls onActivate with the item id when an enabled grid tile is clicked', () => {
      const onActivate = vi.fn();
      const items: ListItem[] = [
        { id: 'a', label: 'Alpha', disabled: true },
        { id: 'b', label: 'Beta' },
      ];
      renderLayout(items, onActivate, 'grid');

      fireEvent.click(screen.getByText('Beta'));
      expect(onActivate).toHaveBeenCalledWith('b');
      expect(onActivate).toHaveBeenCalledTimes(1);
    });
  });
});
