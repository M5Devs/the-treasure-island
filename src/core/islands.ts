import type { TKey } from '../i18n';
import type { IslandId } from './progress';
import { SCENE_KEYS } from '../config/game';

export interface IslandDef {
  id: IslandId;
  nameKey: TKey;
  subKey: TKey;
  sceneKey: string;
  accent: number;
  accentDark: number;
  /** Position on the 1280x720 design box. */
  x: number;
  y: number;
  scale: number;
  icon: 'letter' | 'coin' | 'shape' | 'word' | 'riddle';
  /** Boat dock beside the island, on the sailing route. */
  dock: { x: number; y: number };
}

export const ISLANDS: IslandDef[] = [
  {
    id: 'letters',
    nameKey: 'island.letters.name',
    subKey: 'island.letters.sub',
    sceneKey: SCENE_KEYS.letters,
    accent: 0x4caf50,
    accentDark: 0x2f7d33,
    x: 160,
    y: 470,
    scale: 0.76,
    icon: 'letter',
    dock: { x: 300, y: 515 },
  },
  {
    id: 'numbers',
    nameKey: 'island.numbers.name',
    subKey: 'island.numbers.sub',
    sceneKey: SCENE_KEYS.numbers,
    accent: 0x2f80ed,
    accentDark: 0x1b5bb5,
    x: 420,
    y: 265,
    scale: 0.76,
    icon: 'coin',
    dock: { x: 555, y: 315 },
  },
  {
    id: 'shapes',
    nameKey: 'island.shapes.name',
    subKey: 'island.shapes.sub',
    sceneKey: SCENE_KEYS.shapes,
    accent: 0x8e6bd8,
    accentDark: 0x6446a8,
    x: 650,
    y: 470,
    scale: 0.76,
    icon: 'shape',
    dock: { x: 790, y: 515 },
  },
  {
    id: 'words',
    nameKey: 'island.words.name',
    subKey: 'island.words.sub',
    sceneKey: SCENE_KEYS.words,
    accent: 0xe4572e,
    accentDark: 0xb03a1b,
    x: 900,
    y: 265,
    scale: 0.76,
    icon: 'word',
    dock: { x: 1045, y: 315 },
  },
  {
    id: 'riddles',
    nameKey: 'island.riddles.name',
    subKey: 'island.riddles.sub',
    sceneKey: SCENE_KEYS.riddles,
    accent: 0x21b3a8,
    accentDark: 0x157a72,
    x: 1100,
    y: 470,
    scale: 0.72,
    icon: 'riddle',
    dock: { x: 960, y: 508 },
  },
];

export const TREASURE_POS = { x: 1110, y: 190 };

export function islandById(id: IslandId): IslandDef | undefined {
  return ISLANDS.find((island) => island.id === id);
}
