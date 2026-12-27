import { describe, it, expect } from 'vitest';
import { makeAppContext } from '@test/factories';
import { CORE_APPS } from './registry';

describe('core app registry', () => {
  it('has a unique id for every app', () => {
    const ids = CORE_APPS.map((app) => app.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it('gives every app a non-empty id', () => {
    for (const app of CORE_APPS) {
      expect(app.id.length).toBeGreaterThan(0);
    }
  });

  it('gives every app a positive default width', () => {
    for (const app of CORE_APPS) {
      expect(app.geometry.defaultWidth).toBeGreaterThan(0);
    }
  });

  it('gives every app a resolvable title (string or function)', () => {
    const ctx = makeAppContext();
    for (const app of CORE_APPS) {
      const title = typeof app.title === 'function' ? app.title(ctx) : app.title;
      expect(title.length).toBeGreaterThan(0);
    }
  });

  it('includes the core apps by id', () => {
    const ids = new Set<string>(CORE_APPS.map((app) => app.id));
    for (const id of ['terminal', 'about', 'projects', 'blog', 'browser', 'trash']) {
      expect(ids.has(id)).toBe(true);
    }
  });
});
