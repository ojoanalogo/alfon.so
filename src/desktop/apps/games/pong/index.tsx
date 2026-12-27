import { lazy } from 'react';
import { gameApp } from '@desktop/wrappers';

const PongGame = lazy(() => import('./PongGame'));

export default gameApp({
  id: 'pong',
  title: 'pong',
  geometry: { defaultWidth: 360, defaultHeight: 380, initialZ: 15 },
  taskbarTooltip: 'Pong',
  gameMeta: {
    launcherLabel: 'pong.exe',
    graphic: '🏓',
    hint: 'Pong — rebota la pelota con la paleta',
  },
  body: ({ active }) => <PongGame active={active} />,
});
