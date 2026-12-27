import type { AppContext } from '@desktop/wrappers';
import type { ListItem } from '../../wrappers/explorer/types';

/** Canonical game load order (matches lazy chunks in loadGameApps). */
export const GAME_IDS = [
  'snake',
  'pong',
  'breakout',
  'plane',
  'minesweeper',
  'tetris',
  'asteroids',
] as const;

export function gameLauncherItems(findApp: AppContext['findApp']): ListItem[] {
  return GAME_IDS.flatMap((id) => {
    const app = findApp(id);
    if (!app?.gameMeta) return [];
    return [
      {
        id: app.id,
        label: app.gameMeta.launcherLabel,
        kind: 'Juego' as const,
        graphic: app.gameMeta.graphic,
        title: app.gameMeta.hint,
      },
    ];
  });
}
