import { describe, it, expect } from 'vitest';
import { renderHook, waitFor as rtlWaitFor } from '@testing-library/react';
import { useDesktopApps } from './useDesktopApps';
import { GAME_IDS } from '../apps/registry';
import { postWindowId } from '../lib/appIds';
import { makeBlogPost } from '@test/factories';

describe('useDesktopApps', () => {
  it('derives the always-available registry apps when there are no posts', async () => {
    const { result } = renderHook(() => useDesktopApps([]));
    await rtlWaitFor(() => {
      expect(result.current.apps.map((app) => app.id)).toContain(GAME_IDS[0]);
    });
    const ids = result.current.apps.map((app) => app.id);

    expect(ids).toContain('terminal');
    expect(ids).toContain('about');
    expect(ids).toContain('browser');

    expect(ids.some((id) => id.startsWith('post:'))).toBe(false);
  });

  it('loads lazy game apps after mount', async () => {
    const { result } = renderHook(() => useDesktopApps([]));
    await rtlWaitFor(() => {
      expect(result.current.apps.map((app) => app.id)).toContain(GAME_IDS[0]);
    });
    const ids = result.current.apps.map((app) => app.id);
    for (const id of GAME_IDS) {
      expect(ids).toContain(id);
    }
  });

  it('omits posts-gated apps (blog) when there are no posts', async () => {
    const { result } = renderHook(() => useDesktopApps([]));
    await rtlWaitFor(() => expect(result.current.apps.map((app) => app.id)).toContain(GAME_IDS[0]));
    const ids = result.current.apps.map((app) => app.id);

    expect(ids).not.toContain('blog');
  });

  it('includes posts-gated apps and a per-post app when posts are present', async () => {
    const posts = [makeBlogPost({ slug: 'hello', title: 'Hello World' })];
    const { result } = renderHook(() => useDesktopApps(posts));
    await rtlWaitFor(() => expect(result.current.apps.map((app) => app.id)).toContain(GAME_IDS[0]));
    const ids = result.current.apps.map((app) => app.id);

    expect(ids).toContain('blog');
    expect(ids).toContain(postWindowId('hello'));
  });

  it('appends one post app per post, after the core apps and games', async () => {
    const posts = [
      makeBlogPost({ slug: 'one' }),
      makeBlogPost({ slug: 'two' }),
      makeBlogPost({ slug: 'three' }),
    ];
    const { result } = renderHook(() => useDesktopApps(posts));
    await rtlWaitFor(() => expect(result.current.apps.map((app) => app.id)).toContain(GAME_IDS[0]));
    const ids = result.current.apps.map((app) => app.id);

    expect(ids).toContain('post:one');
    expect(ids).toContain('post:two');
    expect(ids).toContain('post:three');

    const firstPostIndex = ids.findIndex((id) => id.startsWith('post:'));
    const lastNonPostIndex = ids.reduce((acc, id, i) => (id.startsWith('post:') ? acc : i), -1);
    expect(firstPostIndex).toBeGreaterThan(lastNonPostIndex);
  });

  it('builds one window def per app, mirroring app ids', async () => {
    const posts = [makeBlogPost({ slug: 'hello' })];
    const { result } = renderHook(() => useDesktopApps(posts));
    await rtlWaitFor(() => expect(result.current.apps.map((app) => app.id)).toContain(GAME_IDS[0]));
    const { apps, defs } = result.current;

    expect(defs.map((d) => d.id)).toEqual(apps.map((a) => a.id));
  });

  it('memoizes apps and defs across rerenders with the same posts array', async () => {
    const posts = [makeBlogPost({ slug: 'hello' })];
    const { result, rerender } = renderHook(({ posts }) => useDesktopApps(posts), {
      initialProps: { posts },
    });
    await rtlWaitFor(() => expect(result.current.apps.map((app) => app.id)).toContain(GAME_IDS[0]));
    const firstApps = result.current.apps;
    const firstDefs = result.current.defs;

    rerender({ posts });
    expect(result.current.apps).toBe(firstApps);
    expect(result.current.defs).toBe(firstDefs);
  });

  it('recomputes apps and defs when the posts array changes', async () => {
    const postsA = [makeBlogPost({ slug: 'a' })];
    const postsB = [makeBlogPost({ slug: 'b' })];
    const { result, rerender } = renderHook(({ posts }) => useDesktopApps(posts), {
      initialProps: { posts: postsA },
    });
    await rtlWaitFor(() => expect(result.current.apps.map((app) => app.id)).toContain(GAME_IDS[0]));
    const firstApps = result.current.apps;

    rerender({ posts: postsB });
    await rtlWaitFor(() => expect(result.current.apps.map((a) => a.id)).toContain('post:b'));
    expect(result.current.apps).not.toBe(firstApps);
    expect(result.current.apps.map((a) => a.id)).not.toContain('post:a');
  });
});
