// Frontmatter dates are midnight UTC; a local time zone would show the day before in Mexico.
export const postDateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export const postLongDateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatReadingTime(minutes: number): string {
  const rounded = Math.max(1, Math.ceil(minutes));
  return `${rounded} min de lectura`;
}
