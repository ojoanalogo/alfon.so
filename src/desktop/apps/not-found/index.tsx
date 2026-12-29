import { defineApp } from '@desktop/wrappers';
import NotFoundContent from './NotFoundContent';

/** Only registered on the 404 page, where it opens instead of `about`. */
export default defineApp({
  id: 'not-found',
  title: 'Error 404',
  iconKey: 'about',
  geometry: { defaultWidth: 576, minWidth: 420, initialZ: 12, center: true },
  desktopIcon: false,
  windowClassName: 'desktop-window--fit-content',
  body: (ctx) => <NotFoundContent onOpenBlog={() => ctx.onOpenApp('blog')} />,
});
