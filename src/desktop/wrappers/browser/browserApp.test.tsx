import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { makeAppContext, makeWindowChromeProps } from '@test/factories';
import { browserApp } from './browserApp';
import { resolveAppTitle, type AppContext } from '../types';

/** Build an AppContext whose browsers.get returns `url` for the given app id. */
function ctxWithUrl(url: string | null, overrides: Partial<AppContext> = {}): AppContext {
  return makeAppContext({
    browsers: {
      ...makeAppContext().browsers,
      get: () => ({ url }) as never,
    },
    ...overrides,
  });
}

describe('browserApp', () => {
  it('carries default browser metadata (className, geometry merge, hidden desktop icon)', () => {
    const app = browserApp({ id: 'site', title: 'mi sitio' });

    expect(app.id).toBe('site');
    expect(app.windowClassName).toBe('desktop-window--browser');
    expect(app.bodyClassName).toBe('browser-window__body');
    expect(app.iconKey).toBe('startup');
    expect(app.desktopIcon).toBe(false);
    expect(app.geometry.defaultWidth).toBe(800);
    expect(app.geometry.minWidth).toBe(480);
  });

  it('merges a partial geometry override over the browser defaults', () => {
    const app = browserApp({ id: 'site', title: 'mi sitio', geometry: { defaultWidth: 1000 } });

    expect(app.geometry.defaultWidth).toBe(1000);
    expect(app.geometry.minWidth).toBe(480);
    expect(app.geometry.initialZ).toBe(30);
  });

  it('seeds initialBrowserUrl from initialUrl (null when absent)', () => {
    expect(
      browserApp({ id: 'a', title: 'mi sitio', initialUrl: 'https://x.test' }).initialBrowserUrl,
    ).toBe('https://x.test');
    expect(browserApp({ id: 'b', title: 'mi sitio' }).initialBrowserUrl).toBe(null);
  });

  it('uses a custom title as the fallback', () => {
    const app = browserApp({ id: 'site', title: 'mi sitio' });
    expect(resolveAppTitle(app, ctxWithUrl(null))).toBe('Mi sitio');
  });

  it('derives the host from the current browser url', () => {
    const app = browserApp({ id: 'site', title: 'mi sitio' });
    expect(resolveAppTitle(app, ctxWithUrl('https://example.com/path?q=1'))).toBe('Example.com');
  });

  it('falls back to initialUrl host when current url is null', () => {
    const app = browserApp({
      id: 'site',
      title: 'mi sitio',
      initialUrl: 'https://fallback.dev/page',
    });
    expect(resolveAppTitle(app, ctxWithUrl(null))).toBe('Fallback.dev');
  });

  it('prefers the current url over initialUrl when both are present', () => {
    const app = browserApp({ id: 'site', title: 'mi sitio', initialUrl: 'https://initial.dev' });
    expect(resolveAppTitle(app, ctxWithUrl('https://current.dev'))).toBe('Current.dev');
  });

  it('renders the iframe body when a url is present', () => {
    const app = browserApp({ id: 'site', title: 'mi sitio' });
    const { container } = render(
      app.render(ctxWithUrl('https://example.com'), makeWindowChromeProps()),
    );

    const iframe = container.querySelector('iframe');
    expect(iframe).toBeTruthy();
    expect(iframe?.getAttribute('src')).toBe('https://example.com');
  });

  it('renders the derived host in the titlebar chrome', () => {
    const app = browserApp({ id: 'site', title: 'mi sitio' });
    const { container } = render(
      app.render(ctxWithUrl('https://news.ycombinator.com/'), makeWindowChromeProps()),
    );

    expect(container.textContent).toContain('News.ycombinator.com');
  });

  it('uses the taskbarTooltip fallback equal to the title', () => {
    expect(browserApp({ id: 'site', title: 'foo' }).taskbarTooltip).toBe('foo');
    expect(
      browserApp({ id: 'site', title: 'mi sitio', taskbarTooltip: 'tip' }).taskbarTooltip,
    ).toBe('tip');
  });

  it('forwards custom iconKey and desktopIcon', () => {
    const desktopIcon = { label: 'Site' };
    const app = browserApp({
      id: 'site',
      title: 'mi sitio',
      iconKey: 'notes',
      desktopIcon,
    });
    expect(app.iconKey).toBe('notes');
    expect(app.desktopIcon).toBe(desktopIcon);
  });

  it('hides the title label in the chrome when hideTitle is set', () => {
    const app = browserApp({ id: 'site', title: 'mi sitio', hideTitle: true });
    const { container } = render(
      app.render(ctxWithUrl('https://news.ycombinator.com/'), makeWindowChromeProps()),
    );
    // The derived host is the title label; hideTitle drops it from the chrome.
    expect(container.textContent).not.toContain('News.ycombinator.com');
  });
});
