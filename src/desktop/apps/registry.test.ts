import { describe, it, expect } from 'vitest';
import { makeAppContext, makeBlogPost } from '@test/factories';
import { CORE_APPS, findApp, createPostApps } from './registry';
import { isPostWindowId } from '../lib/appIds';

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

  it('does not include any dynamic post apps (those are created at runtime)', () => {
    for (const app of CORE_APPS) {
      expect(isPostWindowId(app.id)).toBe(false);
    }
  });
});

describe('findApp', () => {
  it('returns the matching app for a known id', () => {
    for (const app of CORE_APPS) {
      expect(findApp(app.id)).toBe(app);
    }
  });

  it('returns undefined for an unknown id', () => {
    expect(findApp('does-not-exist')).toBeUndefined();
  });

  it('is case-sensitive on the id', () => {
    expect(findApp('Terminal')).toBeUndefined();
    expect(findApp('terminal')).toBeTruthy();
  });
});

describe('re-exported post helpers', () => {
  it('createPostApps builds one app per post and findApp does not see them', () => {
    const posts = [
      makeBlogPost({ slug: 'one', title: 'One' }),
      makeBlogPost({ slug: 'two', title: 'Two' }),
    ];
    const postApps = createPostApps(posts);
    expect(postApps).toHaveLength(2);
    for (const app of postApps) {
      expect(isPostWindowId(app.id)).toBe(true);
      // Dynamic apps live outside the static registry.
      expect(findApp(app.id)).toBeUndefined();
    }
  });
});
