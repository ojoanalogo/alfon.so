import { SOCIAL_LINKS, type SocialLink } from '@/config';

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
}

export interface GithubContributions {
  username: string;
  profileUrl: string;
  total: number;
  days: ContributionDay[];
}

const FETCH_TIMEOUT_MS = 8_000;

export function githubUsernameFromUrl(url: string): string | null {
  try {
    const { hostname, pathname } = new URL(url);
    if (!hostname.endsWith('github.com')) return null;
    const username = pathname.split('/').filter(Boolean)[0];
    return username ?? null;
  } catch {
    return null;
  }
}

export function githubUsernameFromSocialLinks(links: SocialLink[] = SOCIAL_LINKS): string | null {
  const link = links.find((item) => item.platform === 'github');
  return link ? githubUsernameFromUrl(link.url) : null;
}

function githubProfileUrl(username: string): string {
  return `https://github.com/${username}`;
}

function asLevel(value: number): ContributionLevel {
  if (value <= 0) return 0;
  if (value >= 4) return 4;
  return value as ContributionLevel;
}

export function parseContributionApiPayload(payload: unknown): ContributionDay[] {
  if (!payload || typeof payload !== 'object') return [];
  const contributions = (payload as { contributions?: unknown }).contributions;
  if (!Array.isArray(contributions)) return [];

  const days: ContributionDay[] = [];
  for (const entry of contributions) {
    if (!entry || typeof entry !== 'object') continue;
    const { date, count, level } = entry as { date?: unknown; count?: unknown; level?: unknown };
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    days.push({
      date,
      count: typeof count === 'number' && count > 0 ? count : 0,
      level: typeof level === 'number' ? asLevel(level) : 0,
    });
  }
  return days.sort((left, right) => left.date.localeCompare(right.date));
}

export function parseGithubContributionsHtml(html: string): ContributionDay[] {
  // Each cell's count is only in the text of the tooltip that points at its id.
  const countById = new Map<string, number>();
  for (const [, id, count] of html.matchAll(
    /<tool-tip\b[^>]*\sfor="([^"]+)"[^>]*>\s*([\d,]+) contribution/gi,
  )) {
    countById.set(id, Number(count.replaceAll(',', '')));
  }

  const byDate = new Map<string, ContributionDay>();
  const tagRe = /<(?:rect|td)\b[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = tagRe.exec(html))) {
    const tag = match[0];
    const date = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    if (!date) continue;
    const levelMatch = tag.match(/data-level="([0-4])"/);
    const id = tag.match(/\sid="([^"]+)"/)?.[1] ?? '';
    byDate.set(date, {
      date,
      count: countById.get(id) ?? 0,
      level: levelMatch ? asLevel(Number(levelMatch[1])) : 0,
    });
  }
  return [...byDate.values()].sort((left, right) => left.date.localeCompare(right.date));
}

export function totalFromPayload(payload: unknown, days: ContributionDay[]): number {
  if (payload && typeof payload === 'object') {
    const total = (payload as { total?: unknown }).total;
    if (total && typeof total === 'object') {
      const lastYear = (total as { lastYear?: unknown }).lastYear;
      if (typeof lastYear === 'number') return lastYear;
    }
  }
  return days.reduce((sum, day) => sum + day.count, 0);
}

function emptyContributions(username: string): GithubContributions {
  return { username, profileUrl: githubProfileUrl(username), total: 0, days: [] };
}

async function fetchOk(url: string): Promise<Response | null> {
  const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  return response.ok ? response : null;
}

/** Last-year contribution calendar. Failures return an empty series so builds stay green. */
export async function fetchGithubContributions(
  username: string | null,
): Promise<GithubContributions> {
  if (!username) return emptyContributions('');

  const encoded = encodeURIComponent(username);
  try {
    const response = await fetchOk(
      `https://github-contributions-api.jogruber.de/v4/${encoded}?y=last`,
    );
    const payload: unknown = await response?.json();
    const days = parseContributionApiPayload(payload);
    if (days.length > 0) {
      return {
        username,
        profileUrl: githubProfileUrl(username),
        total: totalFromPayload(payload, days),
        days,
      };
    }
  } catch {
    /* try the public GitHub calendar next */
  }

  try {
    const response = await fetchOk(`https://github.com/users/${encoded}/contributions`);
    const html = await response?.text();
    const days = html ? parseGithubContributionsHtml(html) : [];
    if (days.length > 0) {
      return {
        username,
        profileUrl: githubProfileUrl(username),
        total: days.reduce((sum, day) => sum + day.count, 0),
        days,
      };
    }
  } catch {
    /* empty fallback below */
  }

  return emptyContributions(username);
}

export function weeksFromDays(days: ContributionDay[]): Array<Array<ContributionDay | null>> {
  if (days.length === 0) return [];

  const first = days[0];
  const leadingBlanks = new Date(`${first.date}T00:00:00Z`).getUTCDay();
  const padded: Array<ContributionDay | null> = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...days,
  ];

  const weeks: Array<Array<ContributionDay | null>> = [];
  for (let index = 0; index < padded.length; index += 7) {
    const slice = padded.slice(index, index + 7);
    while (slice.length < 7) slice.push(null);
    weeks.push(slice);
  }
  return weeks;
}

const MONTH_LABELS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

/** Calendar date in Spanish with a short month, matching the graph axis. */
export function formatContributionDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return `${date.getUTCDate()} ${MONTH_LABELS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** Consecutive days with at least one contribution. `current` may skip a quiet last day. */
export function contributionStreaks(days: ContributionDay[]): {
  current: number;
  longest: number;
} {
  if (days.length === 0) return { current: 0, longest: 0 };

  let longest = 0;
  let run = 0;
  for (const day of days) {
    if (day.count > 0) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 0;
    }
  }

  let index = days.length - 1;
  if (days[index].count === 0) index -= 1;
  let current = 0;
  while (index >= 0 && days[index].count > 0) {
    current += 1;
    index -= 1;
  }

  return { current, longest };
}

export function monthLabelsForWeeks(
  weeks: Array<Array<ContributionDay | null>>,
): Array<{ index: number; label: string }> {
  const labels: Array<{ index: number; label: string }> = [];
  let lastMonth = -1;
  for (let index = 0; index < weeks.length; index += 1) {
    const first = weeks[index].find((day) => day !== null);
    if (!first) continue;
    const month = new Date(`${first.date}T00:00:00Z`).getUTCMonth();
    if (month === lastMonth) continue;
    if (labels.length > 0 && index - labels[labels.length - 1].index < 2) continue;
    labels.push({ index, label: MONTH_LABELS[month] });
    lastMonth = month;
  }
  return labels;
}
