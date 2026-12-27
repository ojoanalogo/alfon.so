import { Suspense, type ReactNode } from 'react';
import AppLoading from '../apps/AppLoading';
import Window from '../window/Window';
import {
  resolveAppTitle,
  type AppContext,
  type AppDefinition,
  type WindowChromeProps,
} from './types';

export interface DefineAppInput<Id extends string> extends Omit<AppDefinition<Id>, 'render'> {
  /** Window body. The `win` arg is the live window-manager wiring. */
  body: (ctx: AppContext, win: WindowChromeProps) => ReactNode;
  /** Optional titlebar chrome (e.g. the browser URL bar). */
  titleContent?: (ctx: AppContext) => ReactNode;
  /**
   * Optional custom window shell; defaults to the shared `<Window>`. Receives the
   * window-manager wiring plus the resolved title and rendered body, and is
   * responsible for mounting them. Used by archetypes that must wrap `<Window>` in
   * a provider (e.g. the explorer view-mode context), so every archetype still
   * funnels through `defineApp` instead of building its own `render`.
   */
  renderWindow?: (args: {
    win: WindowChromeProps;
    title: string;
    children: ReactNode;
  }) => ReactNode;
}

/**
 * The app primitive: metadata + a `body` (and optional `titleContent`). It
 * generates the standard render that wraps both in the shared <Window>, with a
 * loading fallback for `lazy()` bodies.
 */
export function defineApp<Id extends string>(input: DefineAppInput<Id>): AppDefinition<Id> {
  const { body, titleContent, renderWindow, ...meta } = input;
  return {
    ...meta,
    render: (ctx, win) => {
      const title = resolveAppTitle(meta, ctx);
      const tc = titleContent?.(ctx);
      const children = <Suspense fallback={<AppLoading />}>{body(ctx, win)}</Suspense>;
      if (renderWindow) {
        return renderWindow({ win, title, children });
      }
      return (
        <Window
          {...win}
          title={title}
          titleContent={tc}
          windowClassName={meta.windowClassName}
          bodyClassName={meta.bodyClassName}
        >
          {children}
        </Window>
      );
    },
  };
}
