/** The classic Konami code. Letter keys are matched case-insensitively. */
export const KONAMI_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
] as const;

function matchesKey(key: string, expected: string): boolean {
  // Single-character keys (the b/a letters) are matched case-insensitively;
  // multi-character keys like 'ArrowUp' require an exact match.
  if (expected.length === 1) {
    return key.toLowerCase() === expected.toLowerCase();
  }
  return key === expected;
}

/**
 * Stateful matcher for the Konami sequence. `push` feeds one key and returns
 * `true` exactly on the keystroke that completes the sequence.
 */
export function createKonamiMatcher() {
  let recent: string[] = [];
  return {
    push(key: string): boolean {
      recent = [...recent, key].slice(-KONAMI_SEQUENCE.length);
      return (
        recent.length === KONAMI_SEQUENCE.length &&
        KONAMI_SEQUENCE.every((expected, i) => matchesKey(recent[i]!, expected))
      );
    },
  };
}
