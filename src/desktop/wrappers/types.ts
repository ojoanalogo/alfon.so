import type { ReactNode } from 'react';
import { formatWindowTitle } from '@desktop/lib/formatWindowTitle';
import type { IconKey } from '@desktop/lib/desktopIcons';
import type { AppGeometry, BlogPostSummary } from '../types';
import type { WindowProps } from '../window/Window';
import type { BrowserHistories } from './browser/useBrowserHistories';

export interface PendingNoteOpen {
  noteId: string;
}

export interface NoteOpenBridge {
  consumePendingNoteOpen: () => PendingNoteOpen | null;
  subscribePendingNoteOpen: (listener: () => void) => () => void;
}

export interface TrashItem {
  id: string;
  label: string;
  iconSrc: string;
}

export interface TrashController {
  items: TrashItem[];
  onOpenFile: (windowId: string) => void;
  onRestore: (id: string) => void;
  onRestoreAll: () => void;
  onEmpty: () => void;
}

/** Read-only runtime environment passed to every app's render/body. */
export interface AppContext {
  posts: BlogPostSummary[];
  onOpenPost: (slug: string) => void;
  /** Open a registered app window by id. */
  onOpenApp: (id: string) => void;
  /** Open a URL in the main browser window. */
  onOpenLink: (url: string) => void;
  /** Open a note in the notes app (may open the window separately). */
  onOpenNote: (noteId: string) => void;
  /** Read side of `onOpenNote`, consumed by the notes app. */
  noteOpenBridge: NoteOpenBridge;
  /** Per-browser-app navigation state. */
  browsers: BrowserHistories;
  trash: TrashController;
  iconUrls: Record<string, string>;
  /** Look up a runtime app definition by id (includes dynamic post apps). */
  findApp: (id: string) => AppDefinition | undefined;
}

/**
 * Window-manager wiring handed to each app's render by DesktopShell. Derived
 * from `WindowProps` (minus the chrome/content props the wrapper supplies) so
 * the two cannot drift; `minWidth` is required at this boundary.
 */
export type WindowChromeProps = Omit<
  WindowProps,
  'title' | 'children' | 'titleContent' | 'bodyClassName' | 'windowClassName'
> & { minWidth: number };

export interface DesktopIconConfig {
  label?: string;
  tooltip?: string;
}

/** Metadata for games listed in the juegos/ folder launcher. */
export interface GameMeta {
  launcherLabel: string;
  graphic: string;
  hint: string;
}

/** Resolved app definition. Build with defineApp() or a specialization factory. */
export interface AppDefinition<Id extends string = string> {
  id: Id;
  title: string | ((ctx: AppContext) => string);
  iconKey?: IconKey;
  iconUrl?: string;
  geometry: AppGeometry;
  desktopIcon?: DesktopIconConfig | false;
  taskbarTooltip?: string;
  availableWhen?: (ctx: Pick<AppContext, 'posts'>) => boolean;
  windowClassName?: string;
  bodyClassName?: string;
  gameMeta?: GameMeta;
  /**
   * When set, the browser history for this app is seeded with this URL on
   * first open. Only meaningful for browser-kind apps; ignored by others.
   */
  initialBrowserUrl?: string | null;
  /** Self-contained render; window-manager wiring arrives as `win`. */
  render: (ctx: AppContext, win: WindowChromeProps) => ReactNode;
}

export function resolveAppTitle(app: Pick<AppDefinition, 'title'>, ctx: AppContext): string {
  const raw = typeof app.title === 'function' ? app.title(ctx) : app.title;
  return formatWindowTitle(raw);
}

export function appLabel(app: AppDefinition): string {
  return typeof app.title === 'string' ? app.title : app.id;
}
