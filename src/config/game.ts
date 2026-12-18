export const DESIGN_WIDTH = 1280;
export const DESIGN_HEIGHT = 720;

export const FONT_FAMILY = "'Cairo', system-ui, sans-serif";

export const SCENE_KEYS = {
  boot: 'BootScene',
  map: 'MapScene',
  letters: 'LettersIsland',
  numbers: 'NumbersIsland',
  shapes: 'ShapesIsland',
  words: 'WordsIsland',
  riddles: 'RiddlesIsland',
} as const;

export const STORAGE_KEYS = {
  lang: 'ti.lang.v1',
  progress: 'ti.progress.v2',
  legacyProgress: 'ti.progress.v1',
  muted: 'ti.muted.v1',
  ambient: 'ti.ambient.v1',
  difficulty: 'ti.difficulty.v1',
} as const;

export const ROUNDS = {
  letters: 6,
  numbers: 6,
  shapes: 6,
  words: 3,
  riddles: 3,
} as const;

export const STAGES_PER_ISLAND = 3;
