import Phaser from 'phaser';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../config/game';
import { COLORS, hex } from './theme';
import { makeButton } from './button';
import { createStarRow } from './stars';
import { confettiRain } from '../gfx/particles';
import { createChest } from '../gfx/chest';
import { textStyle } from '../i18n';

export interface CelebrationOptions {
  title: string;
  subtitle?: string;
  stars?: number;
  starsLabel?: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  showChest?: boolean;
  confetti?: boolean;
}

export function celebrate(scene: Phaser.Scene, opts: CelebrationOptions): Phaser.GameObjects.Container {
  if (opts.confetti !== false) confettiRain(scene, 54);

  const layer = scene.add.container(0, 0).setDepth(2000);
  const blocker = scene.add
    .rectangle(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT, 0x04121f, 0.55)
    .setOrigin(0)
    .setInteractive();
  layer.add(blocker);

  const panel = scene.add.container(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2 + 10);
  layer.add(panel);

  const width = 720;
  const height = opts.showChest ? 500 : 470;
  const g = scene.add.graphics();
  g.fillStyle(0x04121f, 0.35);
  g.fillRoundedRect(-width / 2 + 8, -height / 2 + 16, width, height, 40);
  g.fillStyle(COLORS.woodDark, 1);
  g.fillRoundedRect(-width / 2, -height / 2 + 10, width, height, 40);
  g.fillStyle(COLORS.cream, 1);
  g.fillRoundedRect(-width / 2 + 7, -height / 2, width - 14, height - 14, 36);
  g.fillStyle(COLORS.gold, 1);
  g.fillRoundedRect(-width / 2 + 26, -height / 2 + 14, width - 52, 10, 5);
  panel.add(g);

  if (opts.showChest) {
    const chest = createChest(scene, { open: true, scale: 0.95 });
    chest.setPosition(0, -height / 2 + 96);
    panel.add(chest);
    scene.tweens.add({
      targets: chest,
      y: -height / 2 + 88,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  const titleY = -height / 2 + (opts.showChest ? 196 : 74);
  const title = scene.add
    .text(0, titleY, opts.title, textStyle(opts.showChest ? 40 : 44, hex(COLORS.ink)))
    .setOrigin(0.5);
  panel.add(title);

  let cursorY = titleY + 66;

  if (typeof opts.stars === 'number') {
    const stars = createStarRow(scene, opts.stars, 3, 34, 14, true);
    stars.setPosition(0, cursorY + 10);
    panel.add(stars);
    cursorY += 78;
    if (opts.starsLabel) {
      const label = scene.add
        .text(0, cursorY, opts.starsLabel, textStyle(24, hex(COLORS.inkSoft)))
        .setOrigin(0.5);
      panel.add(label);
      cursorY += 44;
    }
  }

  if (opts.subtitle) {
    const subtitle = scene.add
      .text(0, cursorY + 6, opts.subtitle, {
        ...textStyle(26, hex(COLORS.inkSoft)),
        wordWrap: { width: width - 120, useAdvancedWrap: true },
        lineSpacing: 8,
      })
      .setOrigin(0.5);
    panel.add(subtitle);
  }

  const buttonY = height / 2 - 84;
  const primary = makeButton(scene, {
    x: opts.secondaryLabel ? 150 : 0,
    y: buttonY,
    width: opts.secondaryLabel ? 300 : 340,
    height: 84,
    label: opts.primaryLabel,
    fill: COLORS.gold,
    fontSize: 32,
    name: 'celebrate:primary',
    onClick: () => {
      layer.destroy(true);
      opts.onPrimary();
    },
  });
  panel.add(primary);

  if (opts.secondaryLabel) {
    const secondary = makeButton(scene, {
      x: -150,
      y: buttonY,
      width: 280,
      height: 80,
      label: opts.secondaryLabel,
      fill: COLORS.teal,
      textColor: '#ffffff',
      fontSize: 28,
      name: 'celebrate:secondary',
      onClick: () => {
        layer.destroy(true);
        opts.onSecondary?.();
      },
    });
    panel.add(secondary);
  }

  panel.setScale(0.8);
  panel.setAlpha(0);
  scene.tweens.add({ targets: panel, scaleX: 1, scaleY: 1, alpha: 1, duration: 320, ease: 'Back.Out' });
  return layer;
}
