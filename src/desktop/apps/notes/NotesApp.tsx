import { useEffect, useState } from 'react';
import type { NoteOpenBridge } from '@desktop/wrappers';
import NotesSidebar from './NotesSidebar';
import NotesEditor, { type NoteViewMode } from './NotesEditor';
import { useNotes } from './useNotes';

export default function NotesApp({ noteOpenBridge }: { noteOpenBridge: NoteOpenBridge }) {
  const { consumePendingNoteOpen, subscribePendingNoteOpen } = noteOpenBridge;
  const { notes, createNote, updateNote, deleteNote } = useNotes();
  const [initialPending] = useState(() => consumePendingNoteOpen());
  const [activeId, setActiveId] = useState<string | null>(initialPending?.noteId ?? null);
  const [mode, setMode] = useState<NoteViewMode>(initialPending ? 'edit' : 'preview');
  const [query, setQuery] = useState('');

  useEffect(() => {
    return subscribePendingNoteOpen(() => {
      const pending = consumePendingNoteOpen();
      if (!pending) return;
      setActiveId(pending.noteId);
      setMode('edit');
      setQuery('');
    });
  }, [consumePendingNoteOpen, subscribePendingNoteOpen]);

  const q = query.trim().toLowerCase();
  const filteredNotes = q
    ? notes.filter(
        (note) => note.title.toLowerCase().includes(q) || note.content.toLowerCase().includes(q),
      )
    : notes;

  const activeNote = notes.find((note) => note.id === activeId);

  function handleSelect(id: string) {
    setActiveId(id);
    setMode('preview');
  }

  function handleCreate() {
    const id = createNote();
    setActiveId(id);
    setMode('edit');
    setQuery('');
  }

  function handleDelete(id: string) {
    deleteNote(id);
    setActiveId(null);
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <NotesSidebar
        notes={filteredNotes}
        activeId={activeId}
        query={query}
        onQueryChange={setQuery}
        onSelect={handleSelect}
        onCreate={handleCreate}
      />
      <NotesEditor
        key={activeId ?? 'empty'}
        note={activeNote ?? null}
        mode={mode}
        onModeChange={setMode}
        onChange={updateNote}
        onDelete={handleDelete}
        onCreate={handleCreate}
      />
    </div>
  );
}
