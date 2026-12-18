import './style.css';
import Phaser from 'phaser';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from './config/game';
import { BootScene } from './scenes/BootScene';
import { MapScene } from './scenes/MapScene';
import { LettersIsland } from './scenes/LettersIsland';
import { NumbersIsland } from './scenes/NumbersIsland';
import { ShapesIsland } from './scenes/ShapesIsland';
import { WordsIsland } from './scenes/WordsIsland';
import { RiddlesIsland } from './scenes/RiddlesIsland';
import { sfx } from './core/audio';
import { getLang, setLang } from './i18n';
import { installDebugHook } from './core/debug';
import { registerSW } from 'virtual:pwa-register';

setLang(getLang());

// `?renderer=canvas` forces the Canvas renderer so the fallback path can be tested.
const requested = new URLSearchParams(window.location.search).get('renderer');
const rendererType = requested === 'canvas' ? Phaser.CANVAS : requested === 'webgl' ? Phaser.WEBGL : Phaser.AUTO;

const game = new Phaser.Game({
  type: rendererType,
  parent: 'game',
  width: DESIGN_WIDTH,
  height: DESIGN_HEIGHT,
  backgroundColor: '#0b3d63',
  banner: false,
  disableContextMenu: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: DESIGN_WIDTH,
    height: DESIGN_HEIGHT,
  },
  input: {
    activePointers: 4,
    touch: { capture: true },
  },
  render: {
    antialias: true,
    roundPixels: false,
    powerPreference: 'high-performance',
  },
  scene: [BootScene, MapScene, LettersIsland, NumbersIsland, ShapesIsland, WordsIsland, RiddlesIsland],
});

installDebugHook(game);

window.addEventListener(
  'pointerdown',
  () => {
    sfx.unlock();
    sfx.ensureAmbient();
  },
  { once: true },
);

registerSW({ immediate: true });
