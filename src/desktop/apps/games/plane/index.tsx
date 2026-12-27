import { lazy } from 'react';
import { gameApp } from '@desktop/wrappers';

const PlaneGame = lazy(() => import('./PlaneGame'));

export default gameApp({
  id: 'plane',
  title: 'plane',
  geometry: { defaultWidth: 360, defaultHeight: 480, initialZ: 15 },
  taskbarTooltip: 'Plane',
  gameMeta: {
    launcherLabel: 'plane.exe',
    graphic: '✈️',
    hint: 'Plane — esquiva obstáculos con ← → / A D',
  },
  body: ({ active }) => <PlaneGame active={active} />,
});
