import { useState } from 'react';
import { BROWSER_APP_ID, postWindowId } from '../lib/appIds';
import type {
  AppContext,
  AppDefinition,
  NoteOpenBridge,
  PendingNoteOpen,
  TrashController,
} from '@desktop/wrappers';
import type { BlogPostSummary, WindowGeometry } from '../types';
import type { DesktopIconUrls } from '@desktop/lib/desktopIcons';
import type { BrowserHistories } from '../wrappers/browser/useBrowserHistories';

export function createNoteOpenBridge(): NoteOpenBridge & {
  onOpenNote: (noteId: string) => void;
} {
  let pending: PendingNoteOpen | null = null;
  const listeners = new Set<() => void>();

  function onOpenNote(noteId: string): void {
    pending = { noteId };
    for (const listener of listeners) listener();
  }

  function consumePendingNoteOpen(): PendingNoteOpen | null {
    const current = pending;
    pending = null;
    return current;
  }

  function subscribePendingNoteOpen(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { onOpenNote, consumePendingNoteOpen, subscribePendingNoteOpen };
}

interface UseAppContextParams {
  apps: AppDefinition[];
  posts: BlogPostSummary[];
  openWindow: (id: string) => void;
  browsers: BrowserHistories;
  trash: TrashController;
  desktopIconUrls: DesktopIconUrls;
  correctLayout: (id: string, geometry: Partial<WindowGeometry>) => void;
}

export function useDesktopAppContextValue({
  apps,
  posts,
  openWindow,
  browsers,
  trash,
  desktopIconUrls,
  correctLayout,
}: UseAppContextParams): AppContext {
  const [noteOpenBridge] = useState(createNoteOpenBridge);

  function handleOpenLink(url: string) {
    const normalized = browsers.navigate(BROWSER_APP_ID, url);
    if (!normalized) return;
    correctLayout(BROWSER_APP_ID, { height: 520 });
    openWindow(BROWSER_APP_ID);
  }

  return {
    posts,
    onOpenPost: (slug) => openWindow(postWindowId(slug)),
    onOpenApp: openWindow,
    onOpenLink: handleOpenLink,
    onOpenNote: noteOpenBridge.onOpenNote,
    noteOpenBridge,
    browsers,
    trash,
    iconUrls: desktopIconUrls,
    findApp: (id) => apps.find((app) => app.id === id),
  };
}
