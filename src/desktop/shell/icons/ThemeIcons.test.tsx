import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { MoonIcon, SystemIcon } from './ThemeIcons';

describe('ThemeIcons', () => {
  it('applies a custom className when provided', () => {
    const { container } = render(<MoonIcon className="custom-size h-8 w-8" />);
    const svg = container.querySelector('svg');
    const cls = svg?.getAttribute('class') ?? '';
    expect(cls).toContain('custom-size');
    expect(cls).not.toContain('h-4 w-4');
  });

  it('marks icons as decorative via aria-hidden', () => {
    const { container } = render(<SystemIcon />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
  });
});
