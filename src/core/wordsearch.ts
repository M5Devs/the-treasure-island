import { makeRng, randInt, splitLetters, type ThemeEntry } from '../data/schema';
import type { Lang } from '../i18n';

export interface GridPlacement {
  word: string;
  row: number;
  col: number;
  dir: 'h' | 'v';
  /** Cells in reading order. */
  cells: Array<[number, number]>;
}

export interface BuiltGrid {
  size: number;
  /** letters[row][col] in visual left-to-right order. */
  letters: string[][];
  placements: GridPlacement[];
  theme: string;
}

/**
 * Deterministic word-search builder. Words are placed horizontally (right to
 * left in Arabic so they read correctly) or vertically, then the empty cells
 * are filled with letters from the same words. Throws if a theme cannot be
 * placed, so a broken pack fails loudly in tests instead of shipping.
 */
export function buildWordGrid(theme: ThemeEntry, lang: Lang, seed: string): BuiltGrid {
  const size = theme.grid;
  const words = [...new Set(theme.words)].sort((a, b) => splitLetters(b).length - splitLetters(a).length);

  for (let attempt = 0; attempt < 40; attempt += 1) {
    const rng = makeRng(`${seed}:${theme.id}:${attempt}`);
    const letters: string[][] = Array.from({ length: size }, () => Array.from({ length: size }, () => ''));
    const placements: GridPlacement[] = [];
    let failed = false;

    for (const word of words) {
      const chars = splitLetters(word);
      if (chars.length > size) {
        failed = true;
        break;
      }
      let placed = false;
      for (let tries = 0; tries < 400 && !placed; tries += 1) {
        const dir: 'h' | 'v' = rng() < 0.5 ? 'h' : 'v';
        const row = dir === 'v' ? randInt(rng, 0, size - chars.length) : randInt(rng, 0, size - 1);
        const col = dir === 'h' ? randInt(rng, 0, size - chars.length) : randInt(rng, 0, size - 1);

        const cells: Array<[number, number]> = [];
        let fits = true;
        for (let i = 0; i < chars.length; i += 1) {
          const r = dir === 'v' ? row + i : row;
          const c = dir === 'h' ? (lang === 'ar' ? col + chars.length - 1 - i : col + i) : col;
          const existing = letters[r][c];
          if (existing && existing !== chars[i]) {
            fits = false;
            break;
          }
          cells.push([r, c]);
        }
        if (!fits) continue;

        cells.forEach(([r, c], i) => {
          letters[r][c] = chars[i];
        });
        placements.push({ word, row, col, dir, cells });
        placed = true;
      }
      if (!placed) {
        failed = true;
        break;
      }
    }

    if (failed) continue;

    const fillers = Array.from(new Set(words.flatMap((word) => splitLetters(word))));
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (!letters[r][c]) letters[r][c] = fillers[randInt(rng, 0, fillers.length - 1)];
      }
    }

    const built: BuiltGrid = { size, letters, placements, theme: theme.theme };
    if (verifyGrid(built)) return built;
  }

  throw new Error(`word search theme "${theme.id}" could not be built`);
}

/** Every placement must spell its word when read in order. */
export function verifyGrid(grid: BuiltGrid): boolean {
  return grid.placements.every((placement) => {
    const spelled = placement.cells.map(([row, col]) => grid.letters[row][col]).join('');
    return spelled === splitLetters(placement.word).join('');
  });
}

/** True when the tapped cells form the given placement (either direction). */
export function cellsMatch(cells: Array<[number, number]>, placement: GridPlacement): boolean {
  if (cells.length !== placement.cells.length) return false;
  const forward = placement.cells.every(([r, c], i) => cells[i][0] === r && cells[i][1] === c);
  const backward = placement.cells.every(([r, c], i) => cells[cells.length - 1 - i][0] === r && cells[cells.length - 1 - i][1] === c);
  return forward || backward;
}
