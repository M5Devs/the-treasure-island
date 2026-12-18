import lettersPack from './packs/letters.json';
import numbersPack from './packs/numbers.json';
import shapesPack from './packs/shapes.json';
import wordsPack from './packs/words.json';
import fathalPack from './packs/fathal.json';
import wordsearchPack from './packs/wordsearch.json';
import type { Difficulty } from '../core/settings';
import type { ShapeId } from '../core/shapes';
import type { Lang } from '../i18n';

export interface LetterEntry {
  id: string;
  lang: Lang;
  difficulty: Difficulty;
  /** Single glyph shown on the card, e.g. «ش». */
  letter: string;
  /** Example word, e.g. «شمس». */
  word: string;
  emoji: string;
}

export type NumberKind = 'count' | 'missing' | 'add' | 'sub';

export interface NumberEntry {
  id: string;
  difficulty: Difficulty;
  kind: NumberKind;
  /** count: how many coins/gems to draw. */
  count?: number;
  item?: 'coin' | 'gem';
  /** missing: arithmetic sequence start / step / length / missing index. */
  start?: number;
  step?: number;
  length?: number;
  index?: number;
  /** add / sub: operands. */
  a?: number;
  b?: number;
}

export type ShapeKind = 'match' | 'find' | 'pattern';

export interface ShapeEntry {
  id: string;
  difficulty: Difficulty;
  kind: ShapeKind;
  shape: ShapeId;
  /** pattern: the visible sequence; the answer is the next shape. */
  pattern?: ShapeId[];
  answer?: ShapeId;
}

export interface WordEntry {
  id: string;
  lang: Lang;
  difficulty: Difficulty;
  category: string;
  word: string;
  clue: string;
  emoji: string;
  /** Explicitly curated chunks; `chunks.join('') === word`. */
  chunks: string[];
}

export interface ClueEntry {
  clue: string;
  answer: string;
  letterCount: number;
  category: string;
  emoji: string;
  chunks: string[];
}

export interface BoardEntry {
  id: string;
  lang: Lang;
  difficulty: Difficulty;
  title: string;
  clues: ClueEntry[];
}

export interface ThemeEntry {
  id: string;
  lang: Lang;
  difficulty: Difficulty;
  theme: string;
  /** Grid side length: 4 (easy), 5 (medium), 6 (hard). */
  grid: number;
  words: string[];
}

export const LETTERS = lettersPack.items as unknown as LetterEntry[];
export const NUMBERS = numbersPack.items as unknown as NumberEntry[];
export const SHAPES = shapesPack.items as unknown as ShapeEntry[];
export const WORDS = wordsPack.items as unknown as WordEntry[];
export const BOARDS = fathalPack.boards as unknown as BoardEntry[];
export const WORDSEARCH_THEMES = wordsearchPack.themes as unknown as ThemeEntry[];

function byDifficulty<T extends { difficulty: Difficulty }>(items: T[], difficulty: Difficulty): T[] {
  const exact = items.filter((item) => item.difficulty === difficulty);
  return exact.length > 0 ? exact : items;
}

export function lettersFor(lang: Lang, difficulty: Difficulty): LetterEntry[] {
  return byDifficulty(LETTERS.filter((item) => item.lang === lang), difficulty);
}

export function numbersFor(difficulty: Difficulty): NumberEntry[] {
  return byDifficulty(NUMBERS, difficulty);
}

export function shapesFor(difficulty: Difficulty): ShapeEntry[] {
  return byDifficulty(SHAPES, difficulty);
}

export function wordsFor(lang: Lang, difficulty: Difficulty): WordEntry[] {
  return byDifficulty(WORDS.filter((item) => item.lang === lang), difficulty);
}

export function boardsFor(lang: Lang, difficulty: Difficulty): BoardEntry[] {
  return byDifficulty(BOARDS.filter((item) => item.lang === lang), difficulty);
}

export function themesFor(lang: Lang, difficulty: Difficulty): ThemeEntry[] {
  return byDifficulty(WORDSEARCH_THEMES.filter((item) => item.lang === lang), difficulty);
}

/** Stable 32-bit hash so a stage always deals the same board. */
export function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Mulberry32 — small, fast, deterministic PRNG. */
export function makeRng(seed: string | number): () => number {
  let state = typeof seed === 'string' ? hashSeed(seed) : seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Shuffled slice with no repeats; cycles only if the pool is smaller than `count`. */
export function pickRounds<T>(pool: readonly T[], count: number, seed: string | number): T[] {
  if (pool.length === 0) return [];
  const rng = makeRng(seed);
  const shuffled = shuffle(pool, rng);
  const out: T[] = [];
  for (let i = 0; i < count; i += 1) out.push(shuffled[i % shuffled.length]);
  return out;
}

/** Arabic combining marks and tatweel are stripped before building grids. */
const ARABIC_MARKS = /[\u064b-\u0652\u0670\u0640]/g;

export function splitLetters(word: string): string[] {
  return Array.from(word.replace(ARABIC_MARKS, ''));
}

/** Inclusive random integer from a seeded rng. */
export function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}
