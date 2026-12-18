import { STAGES_PER_ISLAND, STORAGE_KEYS } from '../config/game';

export type IslandId = 'letters' | 'numbers' | 'shapes' | 'words' | 'riddles';

export const ISLAND_ORDER: IslandId[] = ['letters', 'numbers', 'shapes', 'words', 'riddles'];

export interface StageRecord {
  stars: number;
  plays: number;
}

export interface IslandRecord {
  stages: StageRecord[];
}

export interface Progress {
  version: 2;
  islands: Record<IslandId, IslandRecord>;
}

function emptyStages(): StageRecord[] {
  return Array.from({ length: STAGES_PER_ISLAND }, () => ({ stars: 0, plays: 0 }));
}

function emptyIsland(): IslandRecord {
  return { stages: emptyStages() };
}

function emptyProgress(): Progress {
  return {
    version: 2,
    islands: {
      letters: emptyIsland(),
      numbers: emptyIsland(),
      shapes: emptyIsland(),
      words: emptyIsland(),
      riddles: emptyIsland(),
    },
  };
}

function clampStars(value: unknown): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : 0;
  return Math.max(0, Math.min(3, n));
}

function sanitizeIsland(raw: unknown): IslandRecord {
  const record = emptyIsland();
  if (!raw || typeof raw !== 'object') return record;
  const stages = (raw as { stages?: unknown }).stages;
  if (!Array.isArray(stages)) return record;
  stages.slice(0, STAGES_PER_ISLAND).forEach((stage, index) => {
    if (!stage || typeof stage !== 'object') return;
    const source = stage as Partial<StageRecord>;
    record.stages[index] = {
      stars: clampStars(source.stars),
      plays: Math.max(0, Math.round(Number(source.plays) || 0)),
    };
  });
  return record;
}

/** Migrates the flat v1 record (one star count per island) into stage 1. */
function migrateV1(): Progress | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.legacyProgress);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      islands?: Record<string, { stars?: unknown; plays?: unknown } | undefined>;
    } | null;
    if (!parsed || typeof parsed !== 'object' || !parsed.islands) return null;
    const progress = emptyProgress();
    for (const id of ISLAND_ORDER) {
      const legacy = parsed.islands[id];
      if (!legacy) continue;
      progress.islands[id].stages[0] = {
        stars: clampStars(legacy.stars),
        plays: Math.max(0, Math.round(Number(legacy.plays) || 0)),
      };
    }
    return progress;
  } catch {
    return null;
  }
}

export function loadProgress(): Progress {
  const fallback = emptyProgress();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.progress);
    if (!raw) {
      const migrated = migrateV1();
      if (migrated) saveProgress(migrated);
      return migrated ?? fallback;
    }
    const parsed = JSON.parse(raw) as { version?: number; islands?: Record<string, unknown> } | null;
    if (!parsed || typeof parsed !== 'object' || !parsed.islands) return fallback;
    for (const id of ISLAND_ORDER) {
      fallback.islands[id] = sanitizeIsland(parsed.islands[id]);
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

/** Records a stage result, keeping the best star rating for that stage. */
export function recordResult(id: IslandId, stage: number, stars: number): Progress {
  const progress = loadProgress();
  const record = progress.islands[id];
  const index = Math.max(0, Math.min(STAGES_PER_ISLAND - 1, stage - 1));
  const slot = record.stages[index];
  slot.stars = Math.max(slot.stars, clampStars(stars));
  slot.plays += 1;
  saveProgress(progress);
  return progress;
}

export function resetProgress(): Progress {
  const progress = emptyProgress();
  saveProgress(progress);
  try {
    localStorage.removeItem(STORAGE_KEYS.legacyProgress);
  } catch {
    /* ignore */
  }
  return progress;
}

export function stageStars(progress: Progress, id: IslandId, stage: number): number {
  const index = Math.max(0, Math.min(STAGES_PER_ISLAND - 1, stage - 1));
  return progress.islands[id].stages[index]?.stars ?? 0;
}

export function islandStars(progress: Progress, id: IslandId): number {
  return progress.islands[id].stages.reduce((sum, stage) => sum + stage.stars, 0);
}

export function islandStagesComplete(progress: Progress, id: IslandId): number {
  return progress.islands[id].stages.filter((stage) => stage.stars >= 1).length;
}

export function stageUnlocked(progress: Progress, id: IslandId, stage: number): boolean {
  if (stage <= 1) return true;
  return stageStars(progress, id, stage - 1) >= 1;
}

export function islandUnlocked(progress: Progress, id: IslandId): boolean {
  const index = ISLAND_ORDER.indexOf(id);
  if (index <= 0) return true;
  const previous = ISLAND_ORDER[index - 1];
  return stageStars(progress, previous, 1) >= 1;
}

/** Every island has its first stage cleared — the treasure milestone. */
export function allIslandsComplete(progress: Progress): boolean {
  return ISLAND_ORDER.every((id) => stageStars(progress, id, 1) >= 1);
}

export function totalStars(progress: Progress): number {
  return ISLAND_ORDER.reduce((sum, id) => sum + islandStars(progress, id), 0);
}

export function maxTotalStars(): number {
  return ISLAND_ORDER.length * STAGES_PER_ISLAND * 3;
}

export function starsForMistakes(mistakes: number): number {
  if (mistakes === 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}
