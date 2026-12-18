import Phaser from 'phaser';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../config/game';
import { COLORS, shade } from '../ui/theme';

export interface SeaLayer {
  container: Phaser.GameObjects.Container;
  update(time: number, delta: number): void;
}

function buildBackgroundTexture(scene: Phaser.Scene): void {
  const key = 'ti-sea-bg';
  if (scene.textures.exists(key)) return;
  const g = scene.add.graphics();
  const bands = [
    { y: 0, h: 150, color: 0x2f97c2 },
    { y: 150, h: 140, color: 0x1b7cab },
    { y: 290, h: 140, color: 0x11628f },
    { y: 430, h: 140, color: 0x0d5279 },
    { y: 570, h: 150, color: 0x093f60 },
  ];
  bands.forEach((band) => {
    g.fillStyle(band.color, 1);
    g.fillRect(0, band.y, DESIGN_WIDTH, band.h);
    // soft wave seam instead of a gradient
    g.fillStyle(shade(band.color, 0.22), 0.55);
    for (let x = -20; x < DESIGN_WIDTH + 20; x += 80) {
      g.fillEllipse(x + 40, band.y, 96, 14);
    }
  });

  // low sun with baked rings (no gradient fill)
  const sun = { x: 168, y: 116 };
  [
    { r: 96, alpha: 0.1 },
    { r: 74, alpha: 0.14 },
    { r: 54, alpha: 0.2 },
    { r: 38, alpha: 0.95 },
  ].forEach((ring) => {
    g.fillStyle(ring.r > 40 ? COLORS.goldLight : 0xfff3c4, ring.alpha);
    g.fillCircle(sun.x, sun.y, ring.r);
  });

  // distant island silhouettes for depth
  g.fillStyle(0x0a4368, 0.55);
  g.fillEllipse(1050, 128, 260, 46);
  g.fillTriangle(980, 128, 1030, 70, 1080, 128);
  g.fillEllipse(400, 142, 200, 34);

  g.generateTexture(key, DESIGN_WIDTH, DESIGN_HEIGHT);
  g.destroy();
}

function buildWaveTexture(scene: Phaser.Scene, key: string, amplitude: number, thickness: number): void {
  if (scene.textures.exists(key)) return;
  const width = 512;
  const height = 72;
  const g = scene.add.graphics();
  const drawWave = (yOffset: number, alpha: number) => {
    g.lineStyle(thickness, COLORS.seaFoam, alpha);
    g.beginPath();
    for (let x = 0; x <= width; x += 6) {
      const y = yOffset + Math.sin((x / width) * Math.PI * 4) * amplitude;
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.strokePath();
  };
  drawWave(height * 0.45, 0.55);
  drawWave(height * 0.45 + 14, 0.25);
  g.generateTexture(key, width, height);
  g.destroy();
}

export function createSea(scene: Phaser.Scene): SeaLayer {
  buildBackgroundTexture(scene);
  buildWaveTexture(scene, 'ti-wave-1', 7, 4);
  buildWaveTexture(scene, 'ti-wave-2', 5, 3);

  const container = scene.add.container(0, 0);
  const bg = scene.add.image(0, 0, 'ti-sea-bg').setOrigin(0);
  container.add(bg);

  const layers = [
    { key: 'ti-wave-1', y: 118, alpha: 0.4, scale: 1.6, speed: 9 },
    { key: 'ti-wave-2', y: 318, alpha: 0.26, scale: 1.9, speed: 16 },
    { key: 'ti-wave-1', y: 512, alpha: 0.3, scale: 2.2, speed: 24 },
    { key: 'ti-wave-2', y: 668, alpha: 0.22, scale: 2.6, speed: 32 },
  ].map((def) => {
    const tile = scene.add
      .tileSprite(0, def.y, DESIGN_WIDTH, 72, def.key)
      .setOrigin(0, 0.5)
      .setAlpha(def.alpha)
      .setScale(1, def.scale);
    container.add(tile);
    return { tile, speed: def.speed };
  });

  // sparkles on the water
  for (let i = 0; i < 22; i += 1) {
    const spark = scene.add.ellipse(
      Phaser.Math.Between(20, DESIGN_WIDTH - 20),
      Phaser.Math.Between(150, DESIGN_HEIGHT - 20),
      Phaser.Math.Between(10, 26),
      Phaser.Math.Between(3, 6),
      0xffffff,
      0.18,
    );
    container.add(spark);
    scene.tweens.add({
      targets: spark,
      alpha: 0.55,
      duration: Phaser.Math.Between(1200, 3200),
      yoyo: true,
      repeat: -1,
      delay: Phaser.Math.Between(0, 2000),
      ease: 'Sine.InOut',
    });
  }

  return {
    container,
    update(_time: number, delta: number) {
      const step = delta / 1000;
      layers.forEach((layer) => {
        layer.tile.tilePositionX += layer.speed * step;
      });
    },
  };
}
