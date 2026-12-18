import Phaser from 'phaser';
import { ChunkyCard } from './card';
import { COLORS, hex, shade } from './theme';
import { textStyle } from '../i18n';

export type IconKind =
  | 'sound-on'
  | 'sound-off'
  | 'globe'
  | 'reset'
  | 'back'
  | 'lock'
  | 'play'
  | 'gear'
  | 'music';

export interface ButtonOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  fontSize?: number;
  fill?: number;
  fillDark?: number;
  textColor?: string;
  name?: string;
  onClick: () => void;
}

export function makeButton(scene: Phaser.Scene, opts: ButtonOptions): ChunkyCard {
  const fill = opts.fill ?? COLORS.gold;
  const fillDark = opts.fillDark ?? shade(fill, -0.3);
  const card = new ChunkyCard(scene, {
    x: opts.x,
    y: opts.y,
    width: opts.width,
    height: opts.height,
    fill,
    fillDark,
    name: opts.name ?? `button:${opts.label}`,
    onClick: opts.onClick,
  });
  const label = scene.add
    .text(0, -3, opts.label, {
      ...textStyle(opts.fontSize ?? Math.round(opts.height * 0.42), opts.textColor ?? hex(COLORS.ink)),
      stroke: hex(shade(fill, 0.55)),
      strokeThickness: 5,
    })
    .setOrigin(0.5);
  const maxWidth = opts.width - 26;
  if (label.width > maxWidth) label.setScale(maxWidth / label.width);
  card.content.add(label);
  return card;
}

export function makeIconButton(
  scene: Phaser.Scene,
  opts: {
    x: number;
    y: number;
    size?: number;
    icon: IconKind;
    fill?: number;
    name?: string;
    onClick: () => void;
    flip?: boolean;
  },
): ChunkyCard {
  const size = opts.size ?? 64;
  const card = new ChunkyCard(scene, {
    x: opts.x,
    y: opts.y,
    width: size,
    height: size,
    fill: opts.fill ?? COLORS.cream,
    fillDark: shade(opts.fill ?? COLORS.cream, -0.32),
    radius: size * 0.3,
    name: opts.name ?? `icon:${opts.icon}`,
    onClick: opts.onClick,
  });
  const g = scene.add.graphics();
  drawIcon(g, opts.icon, size * 0.5, COLORS.ink, opts.flip ?? false);
  card.content.add(g);
  card.setData('icon', opts.icon);
  return card;
}

export function drawIcon(
  g: Phaser.GameObjects.Graphics,
  kind: IconKind,
  size: number,
  color: number,
  flip = false,
): void {
  g.clear();
  const s = size / 2;
  const dir = flip ? -1 : 1;
  switch (kind) {
    case 'sound-on': {
      g.fillStyle(color, 1);
      g.fillRoundedRect(-s * 0.85, -s * 0.28, s * 0.42, s * 0.56, 4);
      g.fillTriangle(-s * 0.46, -s * 0.28, -s * 0.46, s * 0.28, -s * 0.02, s * 0.62);
      g.fillTriangle(-s * 0.46, -s * 0.28, -s * 0.02, -s * 0.62, -s * 0.02, s * 0.62);
      g.lineStyle(Math.max(3, s * 0.13), color, 1);
      g.beginPath();
      g.arc(s * 0.08, 0, s * 0.4, -0.9, 0.9);
      g.strokePath();
      g.beginPath();
      g.arc(s * 0.08, 0, s * 0.72, -0.9, 0.9);
      g.strokePath();
      break;
    }
    case 'sound-off': {
      g.fillStyle(color, 1);
      g.fillRoundedRect(-s * 0.85, -s * 0.28, s * 0.42, s * 0.56, 4);
      g.fillTriangle(-s * 0.46, -s * 0.28, -s * 0.46, s * 0.28, -s * 0.02, s * 0.62);
      g.fillTriangle(-s * 0.46, -s * 0.28, -s * 0.02, -s * 0.62, -s * 0.02, s * 0.62);
      g.lineStyle(Math.max(4, s * 0.16), color, 1);
      g.lineBetween(s * 0.22, -s * 0.3, s * 0.78, s * 0.3);
      g.lineBetween(s * 0.78, -s * 0.3, s * 0.22, s * 0.3);
      break;
    }
    case 'globe': {
      g.lineStyle(Math.max(3, s * 0.12), color, 1);
      g.strokeCircle(0, 0, s * 0.72);
      g.strokeEllipse(0, 0, s * 0.64, s * 1.44);
      g.lineBetween(-s * 0.72, 0, s * 0.72, 0);
      g.beginPath();
      g.arc(0, 0, s * 0.72, -0.6, 0.6);
      g.strokePath();
      break;
    }
    case 'reset': {
      g.lineStyle(Math.max(4, s * 0.14), color, 1);
      g.beginPath();
      g.arc(0, 0, s * 0.56, -Math.PI * 0.75, Math.PI * 0.62);
      g.strokePath();
      g.fillStyle(color, 1);
      g.fillTriangle(s * 0.1, -s * 0.86, s * 0.62, -s * 0.52, s * 0.06, -s * 0.28);
      break;
    }
    case 'back': {
      g.lineStyle(Math.max(5, s * 0.18), color, 1);
      g.beginPath();
      g.moveTo(s * 0.28 * dir, -s * 0.62);
      g.lineTo(-s * 0.34 * dir, 0);
      g.lineTo(s * 0.28 * dir, s * 0.62);
      g.strokePath();
      break;
    }
    case 'lock': {
      g.fillStyle(color, 1);
      g.fillRoundedRect(-s * 0.6, -s * 0.05, s * 1.2, s * 0.85, s * 0.18);
      g.lineStyle(Math.max(4, s * 0.16), color, 1);
      g.beginPath();
      g.arc(0, -s * 0.05, s * 0.38, Math.PI, 0);
      g.strokePath();
      g.fillStyle(0xffffff, 0.85);
      g.fillCircle(0, s * 0.32, s * 0.14);
      break;
    }
    case 'play': {
      g.fillStyle(color, 1);
      g.fillTriangle(-s * 0.38 * dir, -s * 0.62, -s * 0.38 * dir, s * 0.62, s * 0.66 * dir, 0);
      break;
    }
    case 'gear': {
      g.fillStyle(color, 1);
      const teeth = 8;
      for (let i = 0; i < teeth; i += 1) {
        const angle = (i / teeth) * Math.PI * 2;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const inner = s * 0.52;
        const outer = s * 0.86;
        const halfWidth = s * 0.16;
        g.fillPoints(
          [
            new Phaser.Geom.Point(cos * inner - sin * halfWidth, sin * inner + cos * halfWidth),
            new Phaser.Geom.Point(cos * outer - sin * halfWidth * 0.8, sin * outer + cos * halfWidth * 0.8),
            new Phaser.Geom.Point(cos * outer + sin * halfWidth * 0.8, sin * outer - cos * halfWidth * 0.8),
            new Phaser.Geom.Point(cos * inner + sin * halfWidth, sin * inner - cos * halfWidth),
          ],
          true,
        );
      }
      g.fillCircle(0, 0, s * 0.62);
      g.fillStyle(0xfff6df, 1);
      g.fillCircle(0, 0, s * 0.26);
      break;
    }
    case 'music': {
      g.fillStyle(color, 1);
      g.fillEllipse(-s * 0.42, s * 0.42, s * 0.5, s * 0.38);
      g.fillEllipse(s * 0.42, s * 0.18, s * 0.5, s * 0.38);
      g.fillRoundedRect(-s * 0.24, -s * 0.5, s * 0.13, s * 0.94, 3);
      g.fillRoundedRect(s * 0.6, -s * 0.74, s * 0.13, s * 0.94, 3);
      g.fillRoundedRect(-s * 0.24, -s * 0.56, s * 0.97, s * 0.18, 4);
      break;
    }
  }
}
