import { lazy } from 'react';
import { gameApp } from '@desktop/wrappers';

const AsteroidsGame = lazy(() => import('./AsteroidsGame'));

export default gameApp({
  id: 'asteroids',
  title: 'asteroids',
  geometry: { defaultWidth: 360, defaultHeight: 420, initialZ: 15 },
  taskbarTooltip: 'Asteroids',
  gameMeta: {
    launcherLabel: 'asteroids.exe',
    graphic: '☄️',
    hint: 'Asteroids — ← → girar, ↑ acelerar, espacio disparar',
  },
  body: ({ active }) => <AsteroidsGame active={active} />,
});
