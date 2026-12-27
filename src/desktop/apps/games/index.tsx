import { explorerApp } from '@desktop/wrappers';
import { gameLauncherItems } from './gameLauncher';

export default explorerApp({
  id: 'games',
  title: 'juegos/',
  iconKey: 'games',
  defaultMode: 'grid',
  items: (ctx) => gameLauncherItems(ctx.findApp),
  onActivate: (id, ctx) => ctx.onOpenApp(id),
  geometry: { defaultWidth: 480, defaultHeight: 340, initialZ: 13 },
  desktopIcon: { label: 'juegos', tooltip: 'Juegos' },
  taskbarTooltip: 'Juegos',
});
