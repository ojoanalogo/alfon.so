import { explorerApp } from '@desktop/wrappers';
import type { ListItem } from '../../wrappers/explorer/types';

export default explorerApp({
  id: 'blog',
  title: '✍️ últimos posts',
  iconKey: 'blog',
  defaultMode: 'list',
  items: (ctx) =>
    ctx.posts.map<ListItem>((post) => ({
      id: post.slug,
      label: post.title,
      kind: 'Post',
      iconSrc: ctx.iconUrls.blog,
      title: post.description ?? post.title,
    })),
  onActivate: (id, ctx) => ctx.onOpenPost(id),
  availableWhen: (ctx) => ctx.posts.length > 0,
  sidebar: { src: '/covers/blog.jpg', alt: 'Cuaderno abierto con hojas' },
  geometry: { defaultWidth: 576, minHeight: 320, initialZ: 13 },
  desktopIcon: { label: 'blog', tooltip: 'Mis posts' },
  taskbarTooltip: 'Blog',
});
