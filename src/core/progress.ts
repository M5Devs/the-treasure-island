import { STORAGE_KEYS } from '../config/game';

export type IslandId = 'letters' | 'numbers' | 'shapes';

export interface IslandRecord {
  stars: number;
  plays: number;
}

export interface Progress {
  version: 1;
  islands: Record<IslandId, IslandRecord>;
}

export const ISLAND_ORDER: IslandId[] = ['letters', 'numbers', 'shapes'];

function emptyProgress(): Progress {
  return {
    version: 1,
    islands: {
      letters: { stars: 0, plays: 0 },
      numbers: { stars: 0, plays: 0 },
      shapes: { stars: 0, plays: 0 },
    },
  };
}

function clampStars(value: unknown): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : 0;
  return Math.max(0, Math.min(3, n));
}

export function loadProgress(): Progress {
  const fallback = emptyProgress();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.progress);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Progress> | null;
    if (!parsed || typeof parsed !== 'object' || !parsed.islands) return fallback;
    for (const id of ISLAND_ORDER) {
      const record = parsed.islands[id];
      if (record && typeof record === 'object') {
        fallback.islands[id] = {
          stars: clampStars(record.stars),
          plays: Math.max(0, Math.round(Number(record.plays) || 0)),
        };
      }
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progress));
  } catch {
    /* storage unavailable */
  }
}

/** Records an island run, keeping the best star rating. Returns the updated progress. */
export function recordResult(id: IslandId, stars: number): Progress {
  const progress = loadProgress();
  const record = progress.islands[id];
  record.stars = Math.max(record.stars, clampStars(stars));
  record.plays += 1;
  saveProgress(progress);
  return progress;
}

export function resetProgress(): Progress {
  const progress = emptyProgress();
  saveProgress(progress);
  return progress;
}

export function islandUnlocked(id: IslandId, progress: Progress): boolean {
  const index = ISLAND_ORDER.indexOf(id);
  if (index <= 0) return true;
  const previous = progress.islands[ISLAND_ORDER[index - 1]];
  return previous.stars >= 1;
}

export function allIslandsComplete(progress: Progress): boolean {
  return ISLAND_ORDER.every((id) => progress.islands[id].stars >= 1);
}

export function totalStars(progress: Progress): number {
  return ISLAND_ORDER.reduce((sum, id) => sum + progress.islands[id].stars, 0);
}

export function starsForMistakes(mistakes: number): number {
  if (mistakes === 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}
