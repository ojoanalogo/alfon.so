import { lazy } from 'react';
import { gameApp } from '@desktop/wrappers';

const TetrisGame = lazy(() => import('./TetrisGame'));

export default gameApp({
  id: 'tetris',
  title: 'tetris',
  geometry: { defaultWidth: 360, defaultHeight: 480, initialZ: 15 },
  taskbarTooltip: 'Tetris',
  gameMeta: {
    launcherLabel: 'tetris.exe',
    graphic: '🧩',
    hint: 'Tetris — flechas o WASD, espacio para soltar',
  },
  body: ({ active }) => <TetrisGame active={active} />,
});
