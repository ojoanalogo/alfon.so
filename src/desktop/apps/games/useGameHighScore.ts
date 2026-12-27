import { useEffect, useState } from 'react';
import { gameHighScoreName, readStorageItem, writeStorageItem } from '@/lib/storage';

function readGameHighScore(gameId: string): number {
  const raw = readStorageItem(gameHighScoreName(gameId));
  if (!raw) return 0;
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

/** Best stored score; records `score` once the game is finished. */
export function useGameHighScore(gameId: string, score: number, finished: boolean): number {
  const [best, setBest] = useState(() => readGameHighScore(gameId));

  useEffect(() => {
    if (!finished || score <= best) return;
    setBest(score);
    writeStorageItem(gameHighScoreName(gameId), String(score));
  }, [best, finished, gameId, score]);

  return best;
}
