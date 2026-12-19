// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

export const SITE_TITLE = 'alfon.so';
export const SITE_DESCRIPTION =
  'Bienvenido a mi terrenito en internet. Soy Alfonso Reyes, pásale a ver mis proyectos, mi blog y las fotos que voy tomando.';
/** Home page <title>; SITE_TITLE stays short because the desktop UI shows it. */
export const HOME_TITLE = 'Alfonso Reyes · mi terrenito en internet | alfon.so';

export interface NavLink {
  title: string;
  id?: string;
  url?: string;
  redirect?: string;
  tooltip?: string;
}

export const NAV_LINKS: NavLink[] = [
  {
    title: 'index.html',
    id: 'home',
    url: '/',
    tooltip: 'Inicio',
  },
  {
    title: 'blog.sql',
    id: 'blog',
    url: '/blog',
    tooltip: 'Mis posts',
  },
  {
    title: 'photos.jpg',
    redirect: 'https://ojoanalogo.com',
    tooltip: 'Mi vida en fotos',
  },
  {
    title: 'startup.sh',
    redirect: 'https://molecula.digital',
    tooltip: 'Mi startup de productos digitales',
  },
];

export interface DesktopIconDefinition {
  id: string;
  label: string;
  /** Icon key registered in DESKTOP_ICON_URLS. Defaults to id. */
  iconKey?: string;
  /** Direct icon URL; overrides iconKey lookup when set. */
  iconUrl?: string;
  /** Window opened on double-click. */
  windowId: string;
  defaultOpen?: boolean;
  tooltip?: string;
}

export interface DesktopIcon extends DesktopIconDefinition {
  iconSrc: string;
}

// DESKTOP_ICON_DEFS used to live here. The app registry now owns app icons
// (src/desktop/apps/registry.ts).

export type SocialPlatform = 'twitter' | 'github' | 'instagram' | 'linkedin';

export interface SocialLink {
  platform: SocialPlatform;
  url: string;
  label: string;
}

export const SOCIAL_LINKS: SocialLink[] = [
  {
    platform: 'twitter',
    url: 'https://twitter.com/ojoanalogo/',
    label: 'X',
  },
  {
    platform: 'github',
    url: 'https://github.com/ojoanalogo/',
    label: 'Github',
  },
  {
    platform: 'instagram',
    url: 'https://instagram.com/ojo.analogo/',
    label: 'Instagram',
  },
  {
    platform: 'linkedin',
    url: 'https://linkedin.com/in/ojoanalogo',
    label: 'Linkedin',
  },
];
