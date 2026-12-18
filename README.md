English | [العربية](./README.ar.md)

# The Treasure Island

<p align="center">
  <img src="public/icons/icon-192.png" width="120" alt="Treasure Island icon" />
</p>

<p align="center">
  A bilingual (Arabic / English) educational 2D game for kids, built with <b>Phaser 3 + TypeScript + Vite</b>.
</p>

<p align="center">
  <img alt="license" src="https://img.shields.io/badge/license-GPLv3-blue" />
  <img alt="engine" src="https://img.shields.io/badge/engine-Phaser%203-2b7bb9" />
  <img alt="pwa" src="https://img.shields.io/badge/PWA-offline%20ready-5a0fc8" />
</p>

---

## About

A little pirate sails between islands to finish educational challenges and reach the treasure.
The game is touch-first for tablets (iPad / Android), also works with a mouse, installs to the
home screen, and runs fully offline. Its Arabic title is «مغامرة الكنز».

Five islands, three stages each and three difficulty levels — every stage keeps its own stars, so
the game grows with the child.

- **Letters Cove** (`letters`) — pick the letter that starts the example word.
- **Numbers Reef** (`numbers`) — count coins and gems; Eastern-Arabic digits in AR, Western in EN.
- **Shapes Lagoon** (`shapes`) — match circle, triangle, square, star and diamond.
- **Words Cove** (`words`) — build a word from letter or syllable tiles; stage 3 is a word search.
- **Riddles Isle** (`riddles`) — read a clue, then tap chunks from a shared pool to spell the answer.
- **Stages and difficulty** — three stages per island; easy / medium / hard change the number of
  rounds and the difficulty of the words (`ti.difficulty.v1`).
- **Map** — animated sea, drifting clouds, seagulls, a dotted sailing route, and a pirate boat
  that glides along a spline and docks beside the selected island.
- **Progress** — 1–3 stars per stage in `localStorage` (`ti.progress.v2`); stages and islands unlock
  progressively, and the chest pulses with a golden halo when everything is complete.

## Tech stack

| Layer | Choice |
| --- | --- |
| Engine | [Phaser 3](https://phaser.io/) — WebGL with automatic Canvas fallback |
| Language | TypeScript 5 (strict, ES2021 target) |
| Build | Vite 7 (`tsc --noEmit && vite build`) |
| PWA | `vite-plugin-pwa` + Workbox (`generateSW`) |
| Audio | WebAudio API — procedural chimes, no audio files |
| Art | 100% procedural Phaser `Graphics` — no image assets |
| Font | Cairo (Arabic + Latin `woff2`) bundled locally, SIL OFL 1.1 |
| State | `localStorage` — `ti.progress.v2`, `ti.lang.v1`, `ti.muted.v1`, `ti.difficulty.v1` |
| Content | JSON question packs in `src/data/packs/`, typed in `src/data/schema.ts` |
| Runtime dependencies | `phaser` only |

## Run it

```bash
npm install
npm run dev        # dev server on port 12000
npm run build      # tsc --noEmit && vite build -> dist/
npm run preview    # preview the production build on port 12000
npm run icons      # regenerate PWA icons in public/icons
```

Then open `http://localhost:12000`.

## Controls

| Action | How |
| --- | --- |
| Choose an island | Tap the island, then tap “Let’s play!” |
| Switch language | Globe button (EN / ع) — saved in `ti.lang.v1` |
| Mute / unmute | Speaker button — saved in `ti.muted.v1` |
| Reset progress | Circular-arrow button — asks for confirmation |
| Back to the map | Arrow button, top-left of every island screen |

## Project structure

```
src/
  main.ts                 Phaser bootstrap (1280×720, FIT 16:9, 4 touch pointers)
  config/game.ts          Design size, scene/storage keys, round counts
  i18n/index.ts           AR/EN strings, t(), Eastern-Arabic digits, text styles
  data/
    packs/*.json          Question banks: letters, numbers, shapes, words, fathal, wordsearch
    schema.ts             Typed loaders, language/difficulty filters, seeded shuffling
    README.md             Field-by-field pack format for contributors
  core/
    islands.ts            Island registry (names, colours, position, icon, boat dock)
    progress.ts           localStorage progress (3 stages per island), stars, unlock rules
    settings.ts           Difficulty setting
    wordsearch.ts         Word-search grid generator
    audio.ts              WebAudio SFX with persisted mute state
    debug.ts              Debug/test surface (window.__ti)
  gfx/                    Canvas-safe procedural art: sea, clouds, gulls, islands,
                          boat, chest, coins, shapes, particles
  ui/                     Theme, chunky cards/buttons, stars, pills, dialogs,
                          celebration, stage selector, language and sound toggles
  scenes/
    BootScene, MapScene   Loading and the sailing map
    StageScene            Shared HUD, scoring, star persistence, celebration
    QuizScene             Multiple-choice stage loop (letters, numbers, shapes)
    LettersIsland, NumbersIsland, ShapesIsland
    WordsIsland           Word assembly + word search
    RiddlesIsland         Clue boards with a shared chunk pool
public/icons/             Generated PWA icons (regular + maskable)
src/assets/fonts/         Local Cairo font + OFL.txt
```

## Question packs (content without code)

All exercise content lives in JSON, so teachers and translators can edit it without touching
TypeScript. The packs are imported at build time and typed in `src/data/schema.ts`:

| Pack | Contents |
| --- | --- |
| `letters.json` | 36 letters with example words and emoji |
| `numbers.json` | counting, missing-number and small sum/difference rounds |
| `shapes.json` | shape matching, "find the shape" and pattern rounds |
| `words.json` | 72 words (AR/EN) with curated letter or syllable chunks |
| `fathal.json` | 18 riddle boards (72 clues) for the riddle island |
| `wordsearch.json` | 12 themes used by the word-search stage |

Every entry carries `lang` (`ar` / `en`) and `difficulty` (`easy` / `medium` / `hard`), so a pack
can hold as much or as little as you like. Helpers such as `lettersFor(lang, difficulty)` filter a
pack, and `pickRounds(pool, count, seed)` shuffles deterministically per stage.
See [`src/data/README.md`](src/data/README.md) for the exact field list.

**To add questions:** append entries to the JSON pack, run `npm run build` and check the island.
Nothing else changes — no ids to register, no code to touch.

## Add a new island (step by step)

Example: a “Colours Forest” island with the id `colors`.

1. **Register the id** in `src/core/progress.ts`: add `'colors'` to the `IslandId` union and to
   `ISLAND_ORDER`, then add `colors: emptyIsland()` in `emptyProgress()`. Each island gets
   `STAGES_PER_ISLAND` stage records automatically.

2. **Add a scene key** in `src/config/game.ts` (`SCENE_KEYS.colors = 'ColorsIsland'`) and a round
   count in `ROUNDS` (`colors: 6`).

3. **(Optional) Add a JSON pack** in `src/data/packs/`, type it in `src/data/schema.ts` and add a
   filter helper such as `colorsFor(difficulty)` — see `src/data/README.md`.

4. **Add the island definition** in `src/core/islands.ts`: id, `nameKey`, `subKey`, `sceneKey`,
   accent colours, position on the 1280×720 design box, `scale`, `icon`
   (`'letter' | 'coin' | 'shape' | 'word' | 'riddle'`) and the boat `dock` point.

5. **Add strings** in `src/i18n/index.ts`: extend the `TKey` union and `STRINGS` with Arabic and
   English text.

6. **Create the scene** `src/scenes/ColorsIsland.ts`. Extend `QuizScene` when the answer is a set of
   cards, or `StageScene` when you need a custom board:

   ```ts
   export class ColorsIsland extends QuizScene {
     protected readonly islandId = 'colors' as const;
     protected readonly islandNameKey = 'island.colors.name' as const;
     protected readonly totalRounds = ROUNDS.colors;
     protected readonly accent = COLORS.red;

     constructor() {
       super(SCENE_KEYS.colors); // every scene gets a unique key
     }

     protected buildRound(): void {
       // draw the prompt and the answer cards inside this.roundLayer
       // use new ChunkyCard(...) for interactive cards, then:
       //   if (correct) this.correct(card); else this.wrong(card);
     }
   }
   ```

   `StageScene` provides the HUD (back, language, sound, stage pill, progress dots), star bursts,
   scoring, `recordResult()` persistence and the celebration overlay. `QuizScene` adds the
   multiple-choice round loop, the option cards and the debug hooks.

7. **Register the scene** in `src/main.ts` inside the `scene: [...]` array.

8. **Add a boat dock** in `src/scenes/MapScene.ts`: add the point to `DOCKS`, to the
   `Phaser.Curves.Spline` and to `dockT()` (points are evenly spaced at `i / (n - 1)`). Keep the
   dock clear of the island plaque and its stage pips.

9. **Verify**: `npm run build`, then check that the island appears, unlocks after the previous one,
   shows three stage pips, plays every stage, keeps stars in `ti.progress.v2`, and that each card
   responds from its corners.

> Tip: reset quickly with the map’s reset button or `localStorage.removeItem('ti.progress.v2')`.

## Design rules (important)

1. **Every scene** defines `constructor()` with `super({ key: 'UniqueKey' })` — no duplicate keys.
2. **Hit areas**: containers use `setSize(w, h)` and
   `setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains)`.
   Those coordinates are offset by `displayOrigin`, so the rectangle covers the whole widget.
   `ChunkyCard` already does this and adds press/shake animations.
3. **Canvas-safe rendering**: never use `fillGradientStyle` or `setTint`. Paint gradients as colour
   bands and bake colour variants (gold/grey stars, highlights) as drawn shapes.
4. **Fonts**: Cairo is bundled locally in `src/assets/fonts/` (OFL). Use `textStyle()` from `i18n`
   for size, colour and RTL handling.
5. **Digits**: use `digits()` so Arabic mode shows Eastern-Arabic numerals and English mode Western.
6. **Storage**: only `ti.progress.v2`, `ti.lang.v1`, `ti.muted.v1`, `ti.difficulty.v1`, always wrapped in `try/catch`.
7. **Content**: questions live in `src/data/packs/*.json`, never inline in a scene.
8. **Multi-touch**: `activePointers: 4` is enabled; never assume a single pointer.

## Testing and verification

- `npm run build` runs `tsc --noEmit` and the Vite build; it must pass with zero errors.
- Add `?renderer=canvas` to the URL to force Phaser's Canvas renderer (WebGL is the default) and
  confirm the game still looks right without gradients or tints.
- Verify: AR/EN switching, mute, progress after reload, offline reload (service worker), and 16:9
  letterboxing inside a 4:3 window. Click every card near its corners — the whole card must react.
- `npm run e2e` runs the headless Chromium suites in `tools/e2e/` (63 checks: map, stages,
  words, riddles, difficulty, hit areas, AR/EN, mute, offline reload, both renderers). Start a
  server for `dist/` first — see [`tools/e2e/README.md`](tools/e2e/README.md).
- The debug surface `window.__ti` drives those checks: `__ti.state()` (scene, stage, round,
  language, mute, difficulty, stars), `__ti.targets()` (interactive widgets with world bounds),
  `__ti.texts()`, `__ti.answer()` and `__ti.data(key)` for per-scene test data such as the current
  word pieces.

## Install as an app (PWA)

Deploy the `dist/` folder to any static host over HTTPS, open it on an iPad (Safari) or Android
(Chrome), and choose “Add to Home Screen”. The app is landscape, standalone, and works offline
thanks to Workbox. The web app manifest is generated from `vite.config.ts`
(`VitePWA.manifest`) into `dist/manifest.webmanifest`, and the service worker is generated by
Workbox `generateSW` into `dist/sw.js`.

## License and credits

- Code: **GNU GPLv3** — see [LICENSE](LICENSE).
- Font: **Cairo**, SIL Open Font License 1.1 — see [src/assets/fonts/OFL.txt](src/assets/fonts/OFL.txt).
- Inspired by [GCompris](https://gcompris.net/) (GPLv3).
