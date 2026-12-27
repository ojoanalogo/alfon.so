export const postDateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export const postLongDateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function formatReadingTime(minutes: number): string {
  const rounded = Math.max(1, Math.ceil(minutes));
  return `${rounded} min de lectura`;
}
