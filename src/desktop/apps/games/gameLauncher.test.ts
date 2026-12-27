import { describe, it, expect } from 'vitest';
import { loadGameApps } from './loadGameApps';
import { GAME_IDS, gameLauncherItems } from './gameLauncher';

describe('game launcher ↔ registry sync', () => {
  it('derives launcher items from gameMeta in canonical order', async () => {
    const games = await loadGameApps();
    const items = gameLauncherItems((id) => games.find((app) => app.id === id));
    expect(items.map((item) => item.id)).toEqual([...GAME_IDS]);
    expect(items[0]?.label).toMatch(/\.exe$/);
  });
});
