import { lazy } from 'react';
import { gameApp } from '@desktop/wrappers';

const SnakeGame = lazy(() => import('./SnakeGame'));

export default gameApp({
  id: 'snake',
  title: 'snake',
  geometry: { defaultWidth: 360, defaultHeight: 420, initialZ: 15 },
  taskbarTooltip: 'Snake',
  gameMeta: {
    launcherLabel: 'snake.exe',
    graphic: '🐍',
    hint: 'Snake — flechas o WASD',
  },
  body: ({ active }) => <SnakeGame active={active} />,
});
