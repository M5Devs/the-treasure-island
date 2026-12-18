# End-to-end checks

Headless Chromium suites that drive the built game over the DevTools protocol. They need no npm
dependencies: Node 22+ provides `fetch` and `WebSocket`, and Chromium is launched directly.

## Run

```bash
npm run build
npx vite preview --port 4173 &        # or any static server for dist/
npm run e2e
```

`TI_URL` overrides the page under test (default `http://localhost:4173/?renderer=canvas`) and
`TI_SHOTS` the screenshot folder (default `.e2e-shots/`, ignored by git).

The suites force Phaser's Canvas renderer so the fallback path is what gets verified. Run
`smoke.mjs` alone to check both WebGL and Canvas.

| Suite | Covers |
| --- | --- |
| `m3.mjs` | map layout, unlocks, stage selector, letters/numbers/shapes stages, star totals |
| `m4.mjs` | words assembly, word search, riddles, celebration and saved stars |
| `m5.mjs` | difficulty, card hit areas, AR/EN content, mute, 4:3 letterboxing, offline reload |
| `smoke.mjs` | boot and rendering with both renderers |

The checks read state through `window.__ti` (see `src/core/debug.ts`) and click real DOM
coordinates, so a failing check usually means a real hit-area or layout regression.
