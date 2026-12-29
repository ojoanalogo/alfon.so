import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useNotes } from './useNotes';
import { STORAGE } from '@/lib/storage';
import type { Note } from './types';

function readStorage(): Note[] {
  const raw = localStorage.getItem(STORAGE.notes);
  return raw ? (JSON.parse(raw) as Note[]) : [];
}

describe('useNotes', () => {
  it('starts empty when there is nothing persisted', () => {
    const { result } = renderHook(() => useNotes());
    expect(result.current.notes).toEqual([]);
  });

  it('does not write storage on mount before any edit', () => {
    renderHook(() => useNotes());
    expect(localStorage.getItem(STORAGE.notes)).toBeNull();
  });

  it('hydrates initial notes from storage', () => {
    const seeded: Note[] = [
      { id: 'a', title: 'Seed', content: 'hello', updatedAt: '2026-01-01T00:00:00.000Z' },
    ];
    localStorage.setItem(STORAGE.notes, JSON.stringify(seeded));

    const { result } = renderHook(() => useNotes());
    expect(result.current.notes).toEqual(seeded);
  });

  it('createNote prepends a new note and returns its id', () => {
    const { result } = renderHook(() => useNotes());

    let id = '';
    act(() => {
      id = result.current.createNote();
    });

    expect(result.current.notes).toHaveLength(1);
    expect(result.current.notes[0].id).toBe(id);
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
    expect(result.current.notes[0].title).toBe('Nota sin título');
    expect(result.current.notes[0].content).toBe('');
  });

  it('createNote prepends (newest first) and keeps unique ids', () => {
    const { result } = renderHook(() => useNotes());

    let firstId = '';
    let secondId = '';
    act(() => {
      firstId = result.current.createNote();
    });
    act(() => {
      secondId = result.current.createNote();
    });

    expect(result.current.notes).toHaveLength(2);
    expect(firstId).not.toBe(secondId);
    expect(result.current.notes[0].id).toBe(secondId);
    expect(result.current.notes[1].id).toBe(firstId);
  });

  it('updateNote patches title and content for the targeted note only', () => {
    const { result } = renderHook(() => useNotes());

    let idA = '';
    let idB = '';
    act(() => {
      idA = result.current.createNote();
    });
    act(() => {
      idB = result.current.createNote();
    });

    const untouchedB = result.current.notes.find((n) => n.id === idB);

    vi.setSystemTime('2030-01-01T00:00:00.000Z');
    act(() => {
      result.current.updateNote(idA, { title: 'Updated title', content: 'Body text' });
    });
    vi.useRealTimers();

    const updated = result.current.notes.find((n) => n.id === idA);
    expect(updated?.title).toBe('Updated title');
    expect(updated?.content).toBe('Body text');
    expect(updated?.updatedAt).toBe('2030-01-01T00:00:00.000Z');

    expect(result.current.notes.find((n) => n.id === idB)).toEqual(untouchedB);
  });

  it('updateNote can patch a single field (partial patch)', () => {
    const { result } = renderHook(() => useNotes());

    let id = '';
    act(() => {
      id = result.current.createNote();
    });

    act(() => {
      result.current.updateNote(id, { content: 'only content' });
    });

    const note = result.current.notes.find((n) => n.id === id);
    expect(note?.content).toBe('only content');
    expect(note?.title).toBe('Nota sin título');
  });

  it('updateNote on a missing id leaves all notes unchanged', () => {
    const { result } = renderHook(() => useNotes());

    act(() => {
      result.current.createNote();
    });
    const snapshot = result.current.notes;

    act(() => {
      result.current.updateNote('missing-id', { title: 'nope' });
    });

    expect(result.current.notes).toEqual(snapshot);
  });

  it('deleteNote removes only the targeted note', () => {
    const { result } = renderHook(() => useNotes());

    let idA = '';
    let idB = '';
    act(() => {
      idA = result.current.createNote();
    });
    act(() => {
      idB = result.current.createNote();
    });

    act(() => {
      result.current.deleteNote(idA);
    });

    expect(result.current.notes).toHaveLength(1);
    expect(result.current.notes.find((n) => n.id === idA)).toBeUndefined();
    expect(result.current.notes.find((n) => n.id === idB)?.id).toBe(idB);
  });

  it('deleteNote on a missing id is a no-op', () => {
    const { result } = renderHook(() => useNotes());

    act(() => {
      result.current.createNote();
    });
    const snapshot = result.current.notes;

    act(() => {
      result.current.deleteNote('not-here');
    });

    expect(result.current.notes).toEqual(snapshot);
  });

  it('persists notes to localStorage on create', () => {
    const { result } = renderHook(() => useNotes());

    let id = '';
    act(() => {
      id = result.current.createNote();
    });

    const stored = readStorage();
    expect(stored).toHaveLength(1);
    expect(stored[0].id).toBe(id);
  });

  it('persists updates and deletes to localStorage', () => {
    const { result } = renderHook(() => useNotes());

    let id = '';
    act(() => {
      id = result.current.createNote();
    });
    act(() => {
      result.current.updateNote(id, { title: 'Persisted' });
    });

    expect(readStorage()[0].title).toBe('Persisted');

    act(() => {
      result.current.deleteNote(id);
    });

    expect(readStorage()).toEqual([]);
  });

  it('rehydrates persisted state in a fresh hook instance', () => {
    const first = renderHook(() => useNotes());

    let id = '';
    act(() => {
      id = first.result.current.createNote();
    });
    act(() => {
      first.result.current.updateNote(id, { title: 'Survives remount', content: 'kept' });
    });

    // New hook instance reads from the same localStorage.
    const second = renderHook(() => useNotes());
    expect(second.result.current.notes).toHaveLength(1);
    const note = second.result.current.notes[0];
    expect(note.id).toBe(id);
    expect(note.title).toBe('Survives remount');
    expect(note.content).toBe('kept');
  });
});
