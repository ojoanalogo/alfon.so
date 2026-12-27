import { lazy } from 'react';
import { defineApp } from '@desktop/wrappers';

const TerminalApp = lazy(() => import('./TerminalApp'));

export default defineApp({
  id: 'terminal',
  title: 'terminal — guest@alfon.so',
  iconKey: 'terminal',
  geometry: { defaultWidth: 560, defaultHeight: 380, initialZ: 10 },
  desktopIcon: { label: 'terminal', tooltip: 'Terminal' },
  taskbarTooltip: 'Terminal',
  bodyClassName: 'terminal-window__body',
  body: (ctx, win) => (
    <TerminalApp
      posts={ctx.posts}
      focused={win.focused}
      onOpenApp={ctx.onOpenApp}
      onOpenNote={ctx.onOpenNote}
    />
  ),
});
