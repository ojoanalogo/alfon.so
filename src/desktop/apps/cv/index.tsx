import { lazy } from 'react';
import { defineApp } from '@desktop/wrappers';

const CvContent = lazy(() => import('./CvContent'));

export default defineApp({
  id: 'cv',
  title: 'mi_cv_final_FINAL_v7.doc',
  iconKey: 'cv',
  geometry: { defaultWidth: 520, defaultHeight: 480, initialZ: 12 },
  desktopIcon: { label: 'currículum', tooltip: 'Currículum' },
  taskbarTooltip: 'CV',
  body: () => <CvContent />,
});
