import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { makeBlogPost } from '@test/factories';
import { SOCIAL_LINKS } from '@/config';
import type { GithubContributions } from '@/lib/githubContributions';
import AboutContent from './AboutContent';

const SAMPLE_CONTRIBUTIONS: GithubContributions = {
  username: 'ojoanalogo',
  profileUrl: 'https://github.com/ojoanalogo',
  total: 4,
  days: [{ date: '2026-01-04', count: 4, level: 2 }],
};

describe('AboutContent', () => {
  it('renders the heading with the name', () => {
    render(<AboutContent />);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.id).toBe('about-heading');
    expect(heading.textContent).toContain('alfonso reyes');
  });

  it('shows the location in the subtitle', () => {
    render(<AboutContent />);
    expect(screen.getByText(/ingeniero backend · fotógrafo · méxico/)).toBeTruthy();
  });

  it('renders the external work, hobby, community, and project links with correct hrefs', () => {
    render(<AboutContent />);
    const expected: Record<string, string> = {
      'monopolio.com.mx': 'https://monopolio.com.mx',
      'ojoanalogo.com': 'https://ojoanalogo.com',
      'tech atlas': 'https://atlas-sinaloa.tech',
      'spacex ai ambassador': 'https://x.ai',
      'sofinanzas.mx': 'https://sofinanzas.mx',
      'jippy.app': 'https://jippy.app',
      'molecula.digital': 'https://molecula.digital',
      'drims.dev': 'https://drims.dev',
    };
    for (const [text, href] of Object.entries(expected)) {
      const link = screen.getByText(text).closest('a');
      expect(link).not.toBeNull();
      expect(link?.getAttribute('href')).toBe(href);
    }

    const ambassadorLogo = screen
      .getByText('spacex ai ambassador')
      .closest('a')
      ?.parentElement?.querySelector('img');
    expect(ambassadorLogo?.getAttribute('src')).toBe('/favicons/x.ai.svg');
  });

  it('renders a mailto contact link', () => {
    render(<AboutContent />);
    const mail = screen.getByText('hola@alfon.so').closest('a');
    expect(mail?.getAttribute('href')).toBe('mailto:hola@alfon.so');
  });

  it('renders the social media icons', () => {
    const { container } = render(<AboutContent />);
    expect(container.querySelector(`a[href="${SOCIAL_LINKS[0].url}"]`)).toBeTruthy();
  });
});

describe('AboutContent - latest posts', () => {
  const posts = [
    makeBlogPost({ slug: 'a', title: 'First Post', publishDate: '2024-03-01T00:00:00.000Z' }),
    makeBlogPost({ slug: 'b', title: 'Second Post', publishDate: '2024-02-01T00:00:00.000Z' }),
    makeBlogPost({ slug: 'c', title: 'Third Post', publishDate: '2024-01-01T00:00:00.000Z' }),
    makeBlogPost({ slug: 'd', title: 'Fourth Post', publishDate: '2023-12-01T00:00:00.000Z' }),
  ];

  it('renders no posts section when there are none', () => {
    render(<AboutContent />);
    expect(screen.queryByLabelText('Últimos posts')).toBeNull();
    expect(screen.queryByText('últimos posts')).toBeNull();
  });

  it('shows up to the latest three posts (in given order)', () => {
    render(<AboutContent posts={posts} />);
    const list = screen.getByRole('list', { name: 'Últimos posts' });
    expect(
      within(list)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['First Post', 'Second Post', 'Third Post']);
  });

  it('opens a post via onOpenPost when provided (desktop)', () => {
    const onOpenPost = vi.fn();
    render(<AboutContent posts={posts} onOpenPost={onOpenPost} />);
    fireEvent.click(screen.getByText('First Post'));
    expect(onOpenPost).toHaveBeenCalledWith('a');
  });

  it('falls back to a /blog/<slug>/ link when onOpenPost is absent (mobile)', () => {
    render(<AboutContent posts={posts} />);
    const link = screen.getByText('Second Post').closest('a');
    expect(link?.getAttribute('href')).toBe('/blog/b/');
  });
});

describe('AboutContent - github contributions', () => {
  it('hides the matrix when there is no contribution data or no days', () => {
    const { rerender } = render(<AboutContent />);
    expect(screen.queryByText('github')).toBeNull();
    const empty = { ...SAMPLE_CONTRIBUTIONS, days: [] };
    rerender(<AboutContent contributions={empty} posts={[makeBlogPost()]} />);
    expect(screen.queryByText('github')).toBeNull();
  });

  it('renders the contribution matrix when days are present', () => {
    render(<AboutContent contributions={SAMPLE_CONTRIBUTIONS} />);
    expect(screen.getByRole('img', { name: '4 contribuciones el último año' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ver perfil de GitHub ojoanalogo' })).toBeTruthy();
  });
});
