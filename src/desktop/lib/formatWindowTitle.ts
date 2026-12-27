/** Uppercase the first letter in the title; leave the rest unchanged. */
export function formatWindowTitle(title: string): string {
  return title.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase('es'));
}
