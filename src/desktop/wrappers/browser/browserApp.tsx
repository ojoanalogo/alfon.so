import { formatWindowTitle } from '@desktop/lib/formatWindowTitle';
import { defineApp } from '../defineApp';
import BrowserChrome from './BrowserChrome';
import BrowserContent from './BrowserContent';
import type { AppContext, AppDefinition } from '../types';
import type { AppGeometry } from '../../types';

interface BrowserAppInput<Id extends string> {
  id: Id;
  title: string;
  iconKey?: AppDefinition['iconKey'];
  initialUrl?: string | null;
  hideTitle?: boolean;
  geometry?: Partial<AppGeometry>;
  desktopIcon?: AppDefinition['desktopIcon'];
  taskbarTooltip?: string;
}

const DEFAULT_BROWSER_GEOMETRY: AppGeometry = {
  defaultWidth: 800,
  defaultHeight: 520,
  minWidth: 480,
  initialZ: 30,
};

function browserTitle<Id extends string>(input: BrowserAppInput<Id>) {
  return (ctx: AppContext) => {
    const url = ctx.browsers.get(input.id).url ?? input.initialUrl ?? null;
    if (!url) return input.title;
    return new URL(url).host;
  };
}

/** Site-launcher / browser archetype: URL chrome in the titlebar + iframe body. */
export function browserApp<Id extends string>(input: BrowserAppInput<Id>): AppDefinition<Id> {
  const title = browserTitle(input);
  return defineApp({
    id: input.id,
    title,
    iconKey: input.iconKey ?? 'startup',
    geometry: { ...DEFAULT_BROWSER_GEOMETRY, ...input.geometry },
    desktopIcon: input.desktopIcon ?? false,
    taskbarTooltip: input.taskbarTooltip ?? input.title,
    windowClassName: 'desktop-window--browser',
    bodyClassName: 'browser-window__body',
    initialBrowserUrl: input.initialUrl ?? null,
    titleContent: (ctx) => (
      <BrowserChrome
        appId={input.id}
        title={formatWindowTitle(title(ctx))}
        browsers={ctx.browsers}
        hideTitle={input.hideTitle}
      />
    ),
    body: (ctx) => <BrowserContent appId={input.id} browsers={ctx.browsers} />,
  });
}
