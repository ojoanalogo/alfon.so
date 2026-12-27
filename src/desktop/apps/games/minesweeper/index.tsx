import { lazy } from 'react';
import { gameApp } from '@desktop/wrappers';

const MinesweeperGame = lazy(() => import('./MinesweeperGame'));

export default gameApp({
  id: 'minesweeper',
  title: 'minesweeper',
  geometry: { defaultWidth: 360, defaultHeight: 420, initialZ: 15 },
  taskbarTooltip: 'Minesweeper',
  bodyClassName: 'minesweeper-window__body',
  gameMeta: {
    launcherLabel: 'minesweeper.exe',
    graphic: '💣',
    hint: 'Minesweeper — clic para revelar, clic derecho para bandera',
  },
  body: ({ active }) => <MinesweeperGame active={active} />,
});
