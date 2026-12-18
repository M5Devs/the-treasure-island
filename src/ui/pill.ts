import Phaser from 'phaser';
import { COLORS, hex, shade } from './theme';
import { textStyle } from '../i18n';

export function makePill(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  opts: { fill?: number; textColor?: string; fontSize?: number; paddingX?: number; height?: number } = {},
): Phaser.GameObjects.Container {
  const fill = opts.fill ?? COLORS.ink;
  const fontSize = opts.fontSize ?? 22;
  const height = opts.height ?? 42;
  const paddingX = opts.paddingX ?? 22;
  const container = scene.add.container(x, y);
  const text = scene.add
    .text(0, 0, label, textStyle(fontSize, opts.textColor ?? hex(COLORS.cream)))
    .setOrigin(0.5);
  const width = Math.max(height, text.width + paddingX * 2);
  const g = scene.add.graphics();
  g.fillStyle(0x04121f, 0.22);
  g.fillRoundedRect(-width / 2, -height / 2 + 4, width, height, height / 2);
  g.fillStyle(shade(fill, -0.35), 1);
  g.fillRoundedRect(-width / 2, -height / 2 + 3, width, height - 3, height / 2);
  g.fillStyle(fill, 1);
  g.fillRoundedRect(-width / 2, -height / 2, width, height - 5, height / 2);
  g.fillStyle(shade(fill, 0.3), 0.4);
  g.fillRoundedRect(-width / 2 + 14, -height / 2 + 6, width - 28, height * 0.3, height * 0.15);
  container.add(g);
  container.add(text);
  return container;
}
