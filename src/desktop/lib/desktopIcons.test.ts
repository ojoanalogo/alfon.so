import { describe, it, expect, vi, afterEach } from 'vitest';
import type { DesktopIconDefinition } from '@/config';
import { resolveIconUrl, resolveDesktopIcons, type DesktopIconUrls } from './desktopIcons';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('resolveIconUrl', () => {
  it('returns the mapped url for a known key', () => {
    const urls: DesktopIconUrls = { about: '/icons/about.png', blog: '/icons/blog.png' };
    expect(resolveIconUrl(urls, 'about')).toBe('/icons/about.png');
    expect(resolveIconUrl(urls, 'blog')).toBe('/icons/blog.png');
  });

  it('throws in DEV on an unknown key', () => {
    vi.stubEnv('DEV', true);
    const urls: DesktopIconUrls = { about: '/icons/about.png' };
    expect(() => resolveIconUrl(urls, 'missing')).toThrow(/Unknown icon key "missing"/);
  });

  it('throws in DEV when the mapped value is empty (falsy)', () => {
    vi.stubEnv('DEV', true);
    const urls: DesktopIconUrls = { about: '' };
    expect(() => resolveIconUrl(urls, 'about')).toThrow(/Unknown icon key "about"/);
  });

  it('returns "" in production on an unknown key (no throw)', () => {
    vi.stubEnv('DEV', false);
    const urls: DesktopIconUrls = { about: '/icons/about.png' };
    expect(resolveIconUrl(urls, 'missing')).toBe('');
  });
});

describe('resolveDesktopIcons', () => {
  const urls: DesktopIconUrls = {
    about: '/icons/about.png',
    blog: '/icons/blog.png',
    terminal: '/icons/terminal.png',
  };

  const makeDef = (overrides: Partial<DesktopIconDefinition> = {}): DesktopIconDefinition => ({
    id: 'about',
    label: 'About',
    windowId: 'about-window',
    ...overrides,
  });

  it('prefers iconUrl over iconKey when iconUrl is set', () => {
    const defs = [makeDef({ id: 'about', iconKey: 'blog', iconUrl: '/custom/direct.png' })];
    const [icon] = resolveDesktopIcons(defs, urls);
    expect(icon.iconSrc).toBe('/custom/direct.png');
  });

  it('resolves via iconKey when iconUrl is absent', () => {
    const defs = [makeDef({ id: 'about', iconKey: 'blog' })];
    const [icon] = resolveDesktopIcons(defs, urls);
    expect(icon.iconSrc).toBe('/icons/blog.png');
  });

  it('falls back to the id as the lookup key when iconKey is absent', () => {
    const defs = [makeDef({ id: 'terminal' })];
    const [icon] = resolveDesktopIcons(defs, urls);
    expect(icon.iconSrc).toBe('/icons/terminal.png');
  });

  it('preserves all original definition fields and adds iconSrc', () => {
    const defs = [
      makeDef({
        id: 'about',
        label: 'About Me',
        windowId: 'about-window',
        tooltip: 'Open about',
      }),
    ];
    const [icon] = resolveDesktopIcons(defs, urls);
    expect(icon.id).toBe('about');
    expect(icon.label).toBe('About Me');
    expect(icon.windowId).toBe('about-window');
    expect(icon.tooltip).toBe('Open about');
    expect(icon.iconSrc).toBe('/icons/about.png');
  });

  it('throws in DEV when a definition resolves to an unknown key', () => {
    vi.stubEnv('DEV', true);
    const defs = [makeDef({ id: 'nope' })];
    expect(() => resolveDesktopIcons(defs, urls)).toThrow(/Unknown icon key "nope"/);
  });
});
