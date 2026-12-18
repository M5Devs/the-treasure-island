import Phaser from 'phaser';
import { COLORS } from '../ui/theme';

export interface ChestOptions {
  open?: boolean;
  scale?: number;
}

/** Treasure chest. Local origin sits at the base centre. */
export function createChest(scene: Phaser.Scene, opts: ChestOptions = {}): Phaser.GameObjects.Container {
  const container = scene.add.container(0, 0);
  container.setScale(opts.scale ?? 1);

  const g = scene.add.graphics();
  container.add(g);

  g.fillStyle(0x04121f, 0.3);
  g.fillEllipse(0, 48, 150, 30);

  // body
  g.fillStyle(COLORS.woodDark, 1);
  g.fillRoundedRect(-64, -10, 128, 58, 10);
  g.fillStyle(COLORS.wood, 1);
  g.fillRoundedRect(-60, -8, 120, 52, 9);
  g.fillStyle(COLORS.woodLight, 0.8);
  g.fillRoundedRect(-52, -4, 104, 10, 5);

  // gold bands
  [-40, 0, 40].forEach((x) => {
    g.fillStyle(COLORS.goldDark, 1);
    g.fillRoundedRect(x - 7, -10, 14, 58, 4);
    g.fillStyle(COLORS.gold, 1);
    g.fillRoundedRect(x - 5, -8, 10, 54, 3);
  });

  if (opts.open) {
    // gems inside
    g.fillStyle(COLORS.goldLight, 1);
    g.fillCircle(-20, 8, 13);
    g.fillStyle(COLORS.gold, 1);
    g.fillCircle(-20, 8, 9);
    g.fillStyle(0x6fe3d0, 1);
    g.fillCircle(12, 4, 11);
    g.fillStyle(0x9fe9ff, 1);
    g.fillCircle(9, 0, 4);
    g.fillStyle(COLORS.red, 1);
    g.fillCircle(36, 12, 9);
  }

  // lid (separate so it can tilt open)
  const lid = scene.add.container(0, -10);
  container.add(lid);
  const lg = scene.add.graphics();
  lid.add(lg);
  lg.fillStyle(COLORS.woodDark, 1);
  lg.fillRoundedRect(-64, -44, 128, 48, 16);
  lg.fillStyle(COLORS.wood, 1);
  lg.fillRoundedRect(-60, -42, 120, 42, 14);
  lg.fillStyle(COLORS.woodLight, 0.8);
  lg.fillRoundedRect(-50, -38, 100, 10, 6);
  [-40, 0, 40].forEach((x) => {
    lg.fillStyle(COLORS.goldDark, 1);
    lg.fillRoundedRect(x - 7, -44, 14, 46, 4);
    lg.fillStyle(COLORS.gold, 1);
    lg.fillRoundedRect(x - 5, -42, 10, 42, 3);
  });
  if (opts.open) {
    lg.setRotation(-0.55);
    lg.setPosition(0, -6);
  }

  // lock
  if (!opts.open) {
    g.fillStyle(COLORS.goldDark, 1);
    g.fillRoundedRect(-13, 6, 26, 24, 6);
    g.fillStyle(COLORS.gold, 1);
    g.fillRoundedRect(-10, 8, 20, 20, 5);
    g.fillStyle(COLORS.woodDark, 1);
    g.fillCircle(0, 17, 3.5);
  }

  return container;
}

/** Pulsing golden halo used when the chest is ready to open. */
export function createTreasureHalo(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const halo = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(COLORS.gold, 0.1);
  g.fillCircle(0, 0, 150);
  g.fillStyle(COLORS.gold, 0.12);
  g.fillCircle(0, 0, 116);
  g.fillStyle(COLORS.goldLight, 0.16);
  g.fillCircle(0, 0, 84);
  halo.add(g);
  halo.setAlpha(0.85);
  scene.tweens.add({
    targets: halo,
    scaleX: 1.12,
    scaleY: 1.12,
    alpha: 0.5,
    duration: 1400,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut',
  });
  return halo;
}
