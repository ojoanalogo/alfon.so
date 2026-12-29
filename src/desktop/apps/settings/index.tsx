import { lazy, Suspense } from 'react';
import { defineApp } from '@desktop/wrappers';
import AppLoading from '../AppLoading';

// Split the appearance UI (color swatches, wallpaper grid, theme control) out of
// the initial island bundle; it loads when the settings window first opens.
const AppearanceSection = lazy(() => import('./AppearanceSection'));

export default defineApp({
  id: 'settings',
  title: 'ajustes',
  iconKey: 'settings',
  geometry: {
    defaultWidth: 580,
    defaultHeight: 420,
    initialZ: 18,
  },
  desktopIcon: { label: 'ajustes', tooltip: 'Ajustes del escritorio' },
  taskbarTooltip: 'Ajustes',
  bodyClassName: 'card-body--settings',
  body: () => (
    <div className="flex h-full min-h-0 flex-col gap-4 overflow-y-auto px-4 pt-[0.875rem] pb-4">
      <section aria-labelledby="settings-apariencia-heading">
        <h3
          id="settings-apariencia-heading"
          className="m-0 mb-[0.375rem] px-[0.125rem] py-0 text-[0.625rem] font-semibold tracking-[0.04em] text-muted uppercase"
        >
          Apariencia
        </h3>
        <Suspense fallback={<AppLoading />}>
          <AppearanceSection />
        </Suspense>
      </section>
    </div>
  ),
});
