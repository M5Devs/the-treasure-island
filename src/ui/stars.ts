import Phaser from 'phaser';
import { COLORS, shade } from './theme';
import { digits, textStyle } from '../i18n';

export function starPoints(cx: number, cy: number, outer: number, inner = outer * 0.45): Phaser.Geom.Point[] {
  const points: Phaser.Geom.Point[] = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? outer : inner;
    points.push(new Phaser.Geom.Point(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r));
  }
  return points;
}

export function drawStar(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  size: number,
  filled: boolean,
): void {
  const fill = filled ? COLORS.gold : COLORS.grey;
  const dark = filled ? COLORS.goldDark : COLORS.greyDark;
  g.fillStyle(0x04121f, 0.2);
  g.fillPoints(starPoints(x + 1, y + 3, size), true);
  g.fillStyle(dark, 1);
  g.fillPoints(starPoints(x, y, size), true);
  g.fillStyle(fill, 1);
  g.fillPoints(starPoints(x, y - 1.5, size * 0.9), true);
  if (filled) {
    g.fillStyle(COLORS.goldLight, 0.9);
    g.fillPoints(starPoints(x - size * 0.14, y - size * 0.22, size * 0.42), true);
  } else {
    g.fillStyle(shade(COLORS.greyLight, 0.25), 0.8);
    g.fillPoints(starPoints(x - size * 0.14, y - size * 0.22, size * 0.4), true);
  }
}

export function createStarRow(
  scene: Phaser.Scene,
  filled: number,
  total = 3,
  size = 24,
  gap = 8,
  animate = false,
): Phaser.GameObjects.Container {
  const container = scene.add.container(0, 0);
  const width = total * (size * 2) + (total - 1) * gap;
  let x = -width / 2 + size;
  for (let i = 0; i < total; i += 1) {
    const g = scene.add.graphics();
    drawStar(g, x, 0, size, i < filled);
    container.add(g);
    if (animate && i < filled) {
      g.setScale(0);
      scene.tweens.add({
        targets: g,
        scaleX: 1,
        scaleY: 1,
        duration: 320,
        delay: 220 + i * 220,
        ease: 'Back.Out',
      });
      scene.tweens.add({
        targets: g,
        angle: 360,
        duration: 700,
        delay: 220 + i * 220,
        ease: 'Cubic.Out',
      });
    }
    x += size * 2 + gap;
  }
  return container;
}

/** Compact "★ 12 / 45" counter used in the map HUD. */
export function createStarCounter(
  scene: Phaser.Scene,
  x: number,
  y: number,
  filled: number,
  total: number,
): Phaser.GameObjects.Container {
  const container = scene.add.container(x, y);
  // Separate runs keep the reading order stable under the canvas RTL bidi rules.
  const style = textStyle(22, '#fff6df', { rtl: false });
  const filledText = scene.add.text(8, 0, digits(filled), style).setOrigin(1, 0.5);
  const slash = scene.add.text(14, 0, '/', style).setOrigin(0.5);
  const totalText = scene.add.text(20, 0, digits(total), style).setOrigin(0, 0.5);
  const textWidth = filledText.width + slash.width + totalText.width + 18;
  const width = Math.max(126, textWidth + 96);
  const height = 46;
  const g = scene.add.graphics();
  g.fillStyle(0x04121f, 0.25);
  g.fillRoundedRect(-width / 2, -height / 2 + 4, width, height, height / 2);
  g.fillStyle(COLORS.ink, 1);
  g.fillRoundedRect(-width / 2, -height / 2, width, height, height / 2);
  g.fillStyle(shade(COLORS.ink, 0.28), 0.45);
  g.fillRoundedRect(-width / 2 + 14, -height / 2 + 6, width - 28, height * 0.3, 8);
  container.add(g);
  const star = scene.add.graphics();
  drawStar(star, -width / 2 + 32, 0, 15, true);
  container.add(star);
  container.add([filledText, slash, totalText]);
  container.setData('width', width);
  return container;
}
