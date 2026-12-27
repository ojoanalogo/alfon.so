import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import EmptyState from './EmptyState';

describe('EmptyState', () => {
  it('renders the description text', () => {
    render(<EmptyState description="Nothing here yet" />);
    expect(screen.getByText('Nothing here yet')).toBeTruthy();
  });

  it('renders the icon when provided', () => {
    const { container } = render(
      <EmptyState description="No items" icon={<svg data-testid="empty-icon" />} />,
    );
    expect(container.querySelector('[data-testid="empty-icon"]')).toBeTruthy();
  });

  it('renders the action node when provided', () => {
    render(<EmptyState description="No items" action={<button type="button">Retry</button>} />);
    expect(screen.getByText('Retry')).toBeTruthy();
  });

  it('uses centered layout classes by default (non-compact)', () => {
    const { container } = render(<EmptyState description="Centered" />);
    const root = container.querySelector('.empty-state') as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.className).toContain('items-center');
    expect(root.className).toContain('justify-center');
    expect(root.className).toContain('text-center');
    expect(root.className).not.toContain('items-start');
  });

  it('uses tighter left-aligned layout when compact', () => {
    const { container } = render(<EmptyState description="Compact" compact />);
    const root = container.querySelector('.empty-state') as HTMLElement;
    expect(root.className).toContain('items-start');
    expect(root.className).toContain('text-left');
    expect(root.className).not.toContain('items-center');
  });

  it('appends an extra className when provided', () => {
    const { container } = render(<EmptyState description="x" className="custom-cls" />);
    const root = container.querySelector('.empty-state') as HTMLElement;
    expect(root.className).toContain('custom-cls');
  });
});
