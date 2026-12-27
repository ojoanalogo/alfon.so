import { lazy } from 'react';
import { gameApp } from '@desktop/wrappers';

const BreakoutGame = lazy(() => import('./BreakoutGame'));

export default gameApp({
  id: 'breakout',
  title: 'breakout',
  geometry: { defaultWidth: 360, defaultHeight: 400, initialZ: 15 },
  taskbarTooltip: 'Breakout',
  gameMeta: {
    launcherLabel: 'breakout.exe',
    graphic: '🧱',
    hint: 'Breakout — rompe todos los bloques',
  },
  body: ({ active }) => <BreakoutGame active={active} />,
});
