import { STORAGE_KEYS } from '../config/game';

export type Difficulty = 'easy' | 'medium' | 'hard';

export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

const FALLBACK: Difficulty = 'easy';

function read(): Difficulty {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.difficulty);
    return raw === 'medium' || raw === 'hard' || raw === 'easy' ? raw : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

let current: Difficulty = read();

export function getDifficulty(): Difficulty {
  return current;
}

export function setDifficulty(value: Difficulty): Difficulty {
  current = value;
  try {
    localStorage.setItem(STORAGE_KEYS.difficulty, value);
  } catch {
    /* private mode */
  }
  return current;
}

/** 3 choices for the youngest players, 4 for everyone else. */
export function choiceCount(): number {
  return current === 'easy' ? 3 : 4;
}

/** Round count for round-based islands, scaled by difficulty. */
export function roundsFor(base: number): number {
  if (current === 'easy') return Math.max(4, base - 1);
  if (current === 'hard') return base + 1;
  return base;
}
