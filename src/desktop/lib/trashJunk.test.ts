import { describe, it, expect } from 'vitest';
import { TRASH_JUNK, TRASH_JUNK_TASKBAR_NAMES } from './trashJunk';

describe('TRASH_JUNK', () => {
  it('has at least one item', () => {
    expect(TRASH_JUNK.length).toBeGreaterThan(0);
  });

  it('has non-empty ids, names, kinds, and icon sources', () => {
    for (const item of TRASH_JUNK) {
      expect(item.id.trim().length).toBeGreaterThan(0);
      expect(item.name.trim().length).toBeGreaterThan(0);
      expect(item.kind.trim().length).toBeGreaterThan(0);
      expect(item.iconSrc.length).toBeGreaterThan(0);
    }
  });

  it('has unique ids', () => {
    const ids = TRASH_JUNK.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has unique names', () => {
    const names = TRASH_JUNK.map((i) => i.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('optional appId, when present, is non-empty', () => {
    for (const item of TRASH_JUNK) {
      if (item.appId === undefined) continue;
      expect(item.appId.trim().length).toBeGreaterThan(0);
    }
  });

  it('optional size, when present, is non-empty', () => {
    for (const item of TRASH_JUNK) {
      if (item.size === undefined) continue;
      expect(item.size.trim().length).toBeGreaterThan(0);
    }
  });

  it('wires happy as the app-opening junk entry; area51/ovnis are present but inert', () => {
    const byId = new Map(TRASH_JUNK.map((i) => [i.id, i]));

    expect(byId.get('happy')?.appId).toBe('happy');

    for (const id of ['area51', 'ovnis']) {
      const item = byId.get(id);
      expect(item).toBeTruthy();
      expect(item?.appId).toBeUndefined();
    }
  });

  it('folder items can show "—" for size; only some override it explicitly', () => {
    const folders = TRASH_JUNK.filter((i) => i.isFolder);
    expect(folders.length).toBeGreaterThan(0);
    const nodeModules = folders.find((i) => i.id === 'node_modules');
    expect(nodeModules?.size).toBe('1 PB');
  });
});

describe('TRASH_JUNK_TASKBAR_NAMES', () => {
  it('maps app-opening junk entries to their bare filenames', () => {
    expect(TRASH_JUNK_TASKBAR_NAMES.get('happy')).toBe('no_abrir.mp4');
    // Last junk entry with the same appId wins (cv-copy follows cv).
    expect(TRASH_JUNK_TASKBAR_NAMES.get('cv')).toBe('mi_cv_final_FINAL_v7 (copia).doc');
  });
});
