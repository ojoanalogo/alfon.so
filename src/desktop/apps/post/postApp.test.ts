import { describe, it, expect } from 'vitest';
import { makeBlogPost } from '@test/factories';
import { createPostApps } from './postApp';

describe('createPostApps', () => {
  it('derives the id from the post slug via postWindowId', () => {
    const post = makeBlogPost({ slug: 'derived-id' });
    const [app] = createPostApps([post]);
    expect(app.id).toBe('post:derived-id');
  });

  it('sets the title to "<slug>.md" and tooltip to the post title', () => {
    const post = makeBlogPost({ slug: 'readme', title: 'Human Readable Title' });
    const [app] = createPostApps([post]);
    expect(app.title).toBe('readme.md');
    expect(app.taskbarTooltip).toBe('Human Readable Title');
  });

  it('uses the blog icon and hides the desktop icon', () => {
    const [app] = createPostApps([makeBlogPost()]);
    expect(app.iconKey).toBe('blog');
    expect(app.desktopIcon).toBe(false);
  });
});
