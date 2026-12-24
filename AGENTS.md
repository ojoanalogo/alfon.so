# AGENTS.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

## 1. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 2. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:

- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:

- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 3. Testing and Verification

- Define success criteria for multi-step changes and verify each deliverable. Run `pnpm run ci` for local quality checks or `pnpm exec vitest run <path>` for focused iteration.
- Use Vitest and jsdom for logic, hooks, and component behavior. Use `pnpm test:browser` for real layout and pointer behavior, `pnpm test:e2e` for full user flows, and `pnpm test:e2e:prod` for generated HTML and hydration.
- Add a regression test when existing coverage would miss the bug. Assert observable behavior at the lowest layer that can reproduce it. Prefer semantic queries, controlled clocks or randomness when needed, and observable browser readiness.
- When removing a feature, remove tests that only track its former label, command, or markup. Keep absence assertions that protect supported states, compatibility, or documented regressions.
