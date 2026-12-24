// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

/**
 * Site-wide settings: URLs, contact details and analytics.
 * Change values here; components and pages import them, never hard-code them.
 */
export const config = {
  siteUrl: 'https://alfon.so',
  email: 'hola@alfon.so',
  social: {
    x: 'https://twitter.com/ojoanalogo/',
    github: 'https://github.com/ojoanalogo/',
    instagram: 'https://instagram.com/ojo.analogo/',
    linkedin: 'https://linkedin.com/in/ojoanalogo',
  },
  /** Umami. Loaded in production builds only. */
  analytics: {
    host: 'https://analytics.molecula.digital',
    websiteId: '1b018a85-d69c-4ff9-a716-9bf7ae546331',
    /** Session replays and heatmaps. They must also be on in the site's settings in Umami. */
    recorder: true,
  },
} as const;

export const SITE_TITLE = 'alfon.so';
export const SITE_DESCRIPTION =
  'Bienvenido a mi terrenito en internet. Soy Alfonso Reyes, pásale a ver mis proyectos, mi blog y las fotos que voy tomando.';
/** Home page <title>; SITE_TITLE stays short because the desktop UI shows it. */
export const HOME_TITLE = 'Alfonso Reyes | alfon.so';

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
    url: config.social.x,
    label: 'X',
  },
  {
    platform: 'github',
    url: config.social.github,
    label: 'Github',
  },
  {
    platform: 'instagram',
    url: config.social.instagram,
    label: 'Instagram',
  },
  {
    platform: 'linkedin',
    url: config.social.linkedin,
    label: 'Linkedin',
  },
];
