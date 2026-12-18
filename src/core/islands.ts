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
  /** Normalised position on the 1280x720 design box. */
  x: number;
  y: number;
  scale: number;
  icon: 'letter' | 'coin' | 'shape';
}

export const ISLANDS: IslandDef[] = [
  {
    id: 'letters',
    nameKey: 'island.letters.name',
    subKey: 'island.letters.sub',
    sceneKey: SCENE_KEYS.letters,
    accent: 0x4caf50,
    accentDark: 0x2f7d33,
    x: 236,
    y: 486,
    scale: 1,
    icon: 'letter',
  },
  {
    id: 'numbers',
    nameKey: 'island.numbers.name',
    subKey: 'island.numbers.sub',
    sceneKey: SCENE_KEYS.numbers,
    accent: 0x2f80ed,
    accentDark: 0x1b5bb5,
    x: 636,
    y: 300,
    scale: 1.04,
    icon: 'coin',
  },
  {
    id: 'shapes',
    nameKey: 'island.shapes.name',
    subKey: 'island.shapes.sub',
    sceneKey: SCENE_KEYS.shapes,
    accent: 0x8e6bd8,
    accentDark: 0x6446a8,
    x: 1014,
    y: 486,
    scale: 1,
    icon: 'shape',
  },
];

export const TREASURE_POS = { x: 1150, y: 210 };
