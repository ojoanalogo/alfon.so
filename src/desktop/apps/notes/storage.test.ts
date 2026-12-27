import { describe, it, expect, vi } from 'vitest';
import { makeNote } from '@test/factories';
import { STORAGE } from '@/lib/storage';
import { loadNotes, saveNotes } from './storage';
import type { Note } from './types';

describe('notes/storage', () => {
  describe('loadNotes - first load / defaults', () => {
    it('returns an empty array when nothing is stored', () => {
      expect(loadNotes()).toEqual([]);
    });

    it('returns an empty array when the stored value is an empty string', () => {
      localStorage.setItem(STORAGE.notes, '');
      expect(loadNotes()).toEqual([]);
    });
  });

  describe('save/load round-trip', () => {
    it('persists notes and loads them back identically', () => {
      const notes: Note[] = [
        makeNote({ id: 'a', title: 'First', content: 'Hello' }),
        makeNote({ id: 'b', title: 'Second', content: 'World' }),
      ];
      saveNotes(notes);
      const loaded = loadNotes();
      expect(loaded).toEqual(notes);
    });

    it('round-trips an empty array', () => {
      saveNotes([]);
      // Empty stringified array '[]' is truthy, so it is parsed back.
      expect(loadNotes()).toEqual([]);
      expect(localStorage.getItem(STORAGE.notes)).toBe('[]');
    });

    it('overwrites previously saved notes', () => {
      saveNotes([makeNote({ id: 'old' })]);
      saveNotes([makeNote({ id: 'new' })]);
      const loaded = loadNotes();
      expect(loaded).toHaveLength(1);
      expect(loaded[0].id).toBe('new');
    });
  });

  describe('malformed / invalid stored data resilience', () => {
    it('returns [] when stored JSON is malformed', () => {
      localStorage.setItem(STORAGE.notes, '{not valid json');
      expect(loadNotes()).toEqual([]);
    });

    it('returns [] when stored JSON is not an array (object)', () => {
      localStorage.setItem(STORAGE.notes, JSON.stringify({ id: 'a' }));
      expect(loadNotes()).toEqual([]);
    });

    it('filters out entries that are not valid notes', () => {
      const valid = makeNote({ id: 'good' });
      const mixed = [
        valid,
        null,
        42,
        'string',
        { id: 'x' }, // missing other fields
        { id: 1, title: 't', content: 'c', updatedAt: 'u' }, // wrong id type
        { id: 'y', title: 't', content: 'c' }, // missing updatedAt
        { id: 'z', title: 't', content: 'c', updatedAt: 123 }, // wrong updatedAt type
      ];
      localStorage.setItem(STORAGE.notes, JSON.stringify(mixed));
      const loaded = loadNotes();
      expect(loaded).toEqual([valid]);
    });

    it('keeps notes with empty-string fields (still valid strings)', () => {
      const note = makeNote({ id: '', title: '', content: '', updatedAt: '' });
      localStorage.setItem(STORAGE.notes, JSON.stringify([note]));
      expect(loadNotes()).toEqual([note]);
    });
  });

  describe('saveNotes error resilience', () => {
    it('swallows errors thrown by localStorage.setItem (quota / private mode)', () => {
      const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });
      expect(() => saveNotes([makeNote()])).not.toThrow();
      expect(spy).toHaveBeenCalled();
      spy.mockRestore();
    });
  });
});
