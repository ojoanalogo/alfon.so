import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { SettingsRow, SegmentedControl } from './ui';

describe('SettingsRow', () => {
  it('renders the label and children', () => {
    render(
      <SettingsRow label="Tema" hint="sigue el SO">
        <button type="button">control</button>
      </SettingsRow>,
    );

    expect(screen.getByText('Tema')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'control' })).toBeTruthy();
  });

  it('renders the hint', () => {
    render(
      <SettingsRow label="Tema" hint="sigue el SO">
        <span>x</span>
      </SettingsRow>,
    );

    expect(screen.getByText('sigue el SO')).toBeTruthy();
  });
});

describe('SegmentedControl', () => {
  it('wraps each option icon in an aria-hidden element', () => {
    const withIcon = [
      { value: 'x' as const, label: 'First', icon: <svg data-testid="ic" /> },
      { value: 'y' as const, label: 'Second', icon: <svg /> },
    ];

    const { container } = render(
      <SegmentedControl options={withIcon} selected="x" onChange={() => {}} ariaLabel="Icons" />,
    );

    const iconWrappers = container.querySelectorAll('[aria-hidden="true"]');
    expect(iconWrappers.length).toBe(2);
    expect(screen.getByTestId('ic')).toBeTruthy();
  });
});
