import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  fetchGithubContributions,
  githubUsernameFromSocialLinks,
  githubUsernameFromUrl,
  contributionStreaks,
  formatContributionDate,
  monthLabelsForWeeks,
  parseContributionApiPayload,
  parseGithubContributionsHtml,
  totalFromPayload,
  weeksFromDays,
  type ContributionDay,
} from './githubContributions';

function day(date: string, count = 0, level: ContributionDay['level'] = 0): ContributionDay {
  return { date, count, level };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('githubUsernameFromUrl', () => {
  it('reads the first path segment from a github profile url', () => {
    expect(githubUsernameFromUrl('https://github.com/ojoanalogo/')).toBe('ojoanalogo');
    expect(githubUsernameFromUrl('https://github.com/ojoanalogo')).toBe('ojoanalogo');
  });

  it('rejects non-github hosts and invalid urls', () => {
    expect(githubUsernameFromUrl('https://gitlab.com/ojoanalogo')).toBeNull();
    expect(githubUsernameFromUrl('not-a-url')).toBeNull();
  });
});

describe('githubUsernameFromSocialLinks', () => {
  it('finds the github social link', () => {
    expect(
      githubUsernameFromSocialLinks([
        { platform: 'twitter', url: 'https://twitter.com/x', label: 'X' },
        { platform: 'github', url: 'https://github.com/ojoanalogo/', label: 'Github' },
      ]),
    ).toBe('ojoanalogo');
  });

  it('returns null when github is missing', () => {
    expect(githubUsernameFromSocialLinks([])).toBeNull();
  });
});

describe('parseContributionApiPayload', () => {
  it('keeps valid days and sorts them', () => {
    const days = parseContributionApiPayload({
      contributions: [
        { date: '2026-01-02', count: 3, level: 2 },
        { date: '2026-01-01', count: 0, level: 0 },
        { date: 'nope', count: 1, level: 1 },
      ],
    });
    expect(days).toEqual([day('2026-01-01'), day('2026-01-02', 3, 2)]);
  });

  it('returns an empty list for junk payloads', () => {
    expect(parseContributionApiPayload(null)).toEqual([]);
    expect(parseContributionApiPayload({ contributions: 'nope' })).toEqual([]);
  });

  it('clamps levels to 0–4', () => {
    expect(
      parseContributionApiPayload({ contributions: [{ date: '2026-01-01', level: 9 }] }),
    ).toEqual([day('2026-01-01', 0, 4)]);
  });
});

describe('parseGithubContributionsHtml', () => {
  it('reads dates and levels from calendar cells and counts from their tooltips', () => {
    const html = `
      <td data-date="2026-01-02" id="day-0-1" data-level="4" class="ContributionCalendar-day"></td>
      <tool-tip id="tooltip-1" for="day-0-1" class="sr-only">1,204 contributions on January 2nd.</tool-tip>
      <td data-date="2026-01-01" id="day-0-0" data-level="0" class="ContributionCalendar-day"></td>
      <tool-tip id="tooltip-0" for="day-0-0" class="sr-only">No contributions on January 1st.</tool-tip>
      <td data-date="2026-01-03" id="day-0-2" data-level="1" class="ContributionCalendar-day"></td>
      <tool-tip id="tooltip-2" for="day-0-2" class="sr-only">1 contribution on January 3rd.</tool-tip>
    `;
    expect(parseGithubContributionsHtml(html)).toEqual([
      day('2026-01-01', 0, 0),
      day('2026-01-02', 1204, 4),
      day('2026-01-03', 1, 1),
    ]);
  });
});

describe('totalFromPayload', () => {
  it('prefers lastYear when present', () => {
    expect(totalFromPayload({ total: { lastYear: 12 } }, [day('2026-01-01', 99)])).toBe(12);
  });

  it('falls back to summing day counts', () => {
    expect(totalFromPayload({}, [day('2026-01-01', 2), day('2026-01-02', 3)])).toBe(5);
  });
});

describe('weeksFromDays', () => {
  it('pads the first week so Sunday is column-aligned', () => {
    // 2026-01-01 is a Thursday (UTC weekday 4).
    const weeks = weeksFromDays([day('2026-01-01', 1, 1), day('2026-01-02', 2, 1)]);
    expect(weeks[0]).toHaveLength(7);
    expect(weeks[0][4]).toEqual(day('2026-01-01', 1, 1));
    expect(weeks[0][5]).toEqual(day('2026-01-02', 2, 1));
    expect(weeks[0][0]).toBeNull();
  });

  it('returns no weeks for an empty series', () => {
    expect(weeksFromDays([])).toEqual([]);
  });
});

describe('contributionStreaks', () => {
  it('returns zeros for an empty series', () => {
    expect(contributionStreaks([])).toEqual({ current: 0, longest: 0 });
  });

  it('counts consecutive days at the end as the current streak', () => {
    expect(
      contributionStreaks([
        day('2026-01-01', 1),
        day('2026-01-02', 0),
        day('2026-01-03', 2),
        day('2026-01-04', 4),
      ]),
    ).toEqual({ current: 2, longest: 2 });
  });

  it('ignores a quiet last day so a streak can still be current', () => {
    expect(
      contributionStreaks([day('2026-01-01', 1), day('2026-01-02', 3), day('2026-01-03', 0)]),
    ).toEqual({ current: 2, longest: 2 });
  });

  it('tracks a longer historical streak separately from the current one', () => {
    expect(
      contributionStreaks([
        day('2026-01-01', 1),
        day('2026-01-02', 1),
        day('2026-01-03', 1),
        day('2026-01-04', 0),
        day('2026-01-05', 2),
      ]),
    ).toEqual({ current: 1, longest: 3 });
  });
});

describe('formatContributionDate', () => {
  it('uses Spanish short month names and the UTC calendar day', () => {
    expect(formatContributionDate('2026-01-05')).toBe('5 ene 2026');
    expect(formatContributionDate('2026-08-25')).toBe('25 ago 2026');
    expect(formatContributionDate('2025-12-01')).toBe('1 dic 2025');
  });
});

describe('monthLabelsForWeeks', () => {
  it('emits a label when the month changes', () => {
    const days: ContributionDay[] = [];
    for (let index = 4; index <= 32; index += 1) {
      const date = new Date(Date.UTC(2026, 0, index));
      days.push(day(date.toISOString().slice(0, 10)));
    }
    const labels = monthLabelsForWeeks(weeksFromDays(days));
    expect(labels).toEqual([
      { index: 0, label: 'ene' },
      { index: 4, label: 'feb' },
    ]);
  });
});

describe('fetchGithubContributions', () => {
  it('returns an empty series when username is missing', async () => {
    const result = await fetchGithubContributions(null);
    expect(result).toEqual({ username: '', profileUrl: 'https://github.com/', total: 0, days: [] });
  });

  it('uses the JSON API when it returns days', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        total: { lastYear: 4 },
        contributions: [{ date: '2026-01-01', count: 4, level: 2 }],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchGithubContributions('ojoanalogo');
    expect(result.total).toBe(4);
    expect(result.days).toEqual([day('2026-01-01', 4, 2)]);
    expect(result.profileUrl).toBe('https://github.com/ojoanalogo');
    expect(String(fetchMock.mock.calls[0][0])).toContain('ojoanalogo');
  });

  it('falls back to GitHub HTML when the JSON API is empty', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ contributions: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () =>
          '<td data-date="2026-02-01" id="day-0-0" data-level="3"></td><tool-tip for="day-0-0">8 contributions on February 1st.</tool-tip>',
      });
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchGithubContributions('ojoanalogo');
    expect(result.days).toEqual([day('2026-02-01', 8, 3)]);
    expect(result.total).toBe(8);
  });

  it('returns an empty series when both sources fail', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const result = await fetchGithubContributions('ojoanalogo');
    expect(result.days).toEqual([]);
    expect(result.username).toBe('ojoanalogo');
  });
});
