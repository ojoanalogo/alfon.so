/**
 * Cross-layer style tokens shared by Astro components and React desktop shells.
 *
 * Keep these as plain class strings (not Tailwind config) so they remain
 * statically analyzable by the JIT and usable inside both .astro and .tsx files.
 */

export const BORDER_DEFAULT = 'border-gray-400/50 dark:border-gray-400/30';

/** Shared surface used by static cards. */
export const CARD_BASE = [
  'rounded-lg border bg-surface font-mono text-sm backdrop-blur-lg',
  'transition-all duration-300 hover:shadow-sm',
  'dark:hover:shadow-md dark:hover:shadow-black/20',
  BORDER_DEFAULT,
].join(' ');

/** Shared shell for desktop popovers and menus. */
export const DESKTOP_OVERLAY_SURFACE =
  'border border-[color:var(--color-hairline-strong)] bg-[var(--color-overlay)] font-[ui-monospace,monospace] text-[0.6875rem] text-primary backdrop-blur-[8px]';

export const DESKTOP_OVERLAY_SHADOW =
  'shadow-[inset_0_1px_0_var(--color-overlay-highlight),2px_3px_0_var(--color-overlay-shadow)]';

const ACTION_BTN_BASE =
  'cursor-pointer border border-[rgb(113_113_122/0.4)] bg-[rgb(255_255_255/0.4)] px-2 py-1 font-[inherit] text-[0.65rem] hover:text-primary dark:bg-[rgb(0_0_0/0.2)]';

/** Compact secondary button used in window footers (explorer actions, settings). */
export const WINDOW_ACTION_BTN = `${ACTION_BTN_BASE} text-secondary hover:border-[color:var(--color-highlight-border)]`;

/** Destructive variant — red label, red hover border. */
export const WINDOW_ACTION_BTN_DESTRUCTIVE = `${ACTION_BTN_BASE} text-[rgb(220_38_38)] hover:border-[rgb(220_38_38)] dark:text-[rgb(248_113_113)]`;
