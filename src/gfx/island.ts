import Phaser from 'phaser';
import { COLORS } from '../ui/theme';

export interface IslandArtOptions {
  accent: number;
  accentDark: number;
  locked?: boolean;
  icon: 'letter' | 'coin' | 'shape' | 'word' | 'riddle';
  glyph?: string;
}

const PALETTE = {
  sand: COLORS.sand,
  sandDark: COLORS.sandDark,
  sandShadow: COLORS.sandShadow,
  grass: COLORS.grass,
  grassDark: COLORS.grassDark,
  wood: COLORS.wood,
  woodDark: COLORS.woodDark,
  leaf: 0x3f9e52,
  leafDark: 0x2c7a3d,
  rock: 0x8fa3ae,
  rockDark: 0x6f8593,
};

function leaf(g: Phaser.GameObjects.Graphics, x: number, y: number, angle: number, length: number, color: number): void {
  const dx = Math.cos(angle) * length;
  const dy = Math.sin(angle) * length;
  const px = Math.cos(angle + Math.PI / 2) * 12;
  const py = Math.sin(angle + Math.PI / 2) * 12;
  g.fillStyle(color, 1);
  g.fillPoints(
    [
      new Phaser.Geom.Point(x, y),
      new Phaser.Geom.Point(x + dx * 0.55 + px, y + dy * 0.55 + py),
      new Phaser.Geom.Point(x + dx, y + dy + 14),
      new Phaser.Geom.Point(x + dx * 0.55 - px, y + dy * 0.55 - py),
    ],
    true,
  );
}

/** Draws a cute pirate island. Local origin sits at the centre of the sand. */
export function createIslandArt(scene: Phaser.Scene, opts: IslandArtOptions): Phaser.GameObjects.Container {
  const locked = opts.locked ?? false;
  const sand = locked ? 0xb9c3c9 : PALETTE.sand;
  const sandDark = locked ? 0x98a6ae : PALETTE.sandDark;
  const sandShadow = locked ? 0x849199 : PALETTE.sandShadow;
  const grass = locked ? 0xa9b8c1 : PALETTE.grass;
  const grassDark = locked ? 0x8b9aa3 : PALETTE.grassDark;
  const wood = locked ? 0x8b969e : PALETTE.wood;
  const woodDark = locked ? 0x6f7a82 : PALETTE.woodDark;
  const leafColor = locked ? 0x7d939f : PALETTE.leaf;
  const leafDark = locked ? 0x69808d : PALETTE.leafDark;
  const accent = locked ? COLORS.grey : opts.accent;
  const accentDark = locked ? COLORS.greyDark : opts.accentDark;

  const container = scene.add.container(0, 0);
  const g = scene.add.graphics();
  container.add(g);

  g.fillStyle(0x04121f, 0.22);
  g.fillEllipse(0, 48, 310, 74);
  g.fillStyle(sandShadow, 1);
  g.fillEllipse(0, 34, 300, 88);
  g.fillStyle(sandDark, 1);
  g.fillEllipse(0, 26, 286, 78);
  g.fillStyle(sand, 1);
  g.fillEllipse(0, 16, 268, 68);
  g.fillStyle(grassDark, 1);
  g.fillEllipse(0, -14, 204, 82);
  g.fillStyle(grass, 1);
  g.fillEllipse(0, -24, 190, 68);

  // rocks
  g.fillStyle(PALETTE.rockDark, 1);
  g.fillEllipse(76, 20, 46, 26);
  g.fillStyle(PALETTE.rock, 1);
  g.fillEllipse(74, 14, 38, 20);
  g.fillStyle(PALETTE.rockDark, 1);
  g.fillEllipse(-92, 26, 38, 20);
  g.fillStyle(PALETTE.rock, 1);
  g.fillEllipse(-94, 21, 30, 15);

  // palm trunk
  const trunkPoints: Phaser.Geom.Point[] = [];
  const segments = 5;
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const x = -42 - t * 18;
    const y = -22 - t * 96;
    const halfWidth = 11 - t * 4;
    trunkPoints.push(new Phaser.Geom.Point(x - halfWidth, y));
    trunkPoints.push(new Phaser.Geom.Point(x + halfWidth, y));
  }
  g.fillStyle(woodDark, 1);
  g.fillPoints(trunkPoints, true);
  for (let i = 0; i < segments; i += 1) {
    const t = (i + 0.5) / segments;
    const x = -42 - t * 18;
    const y = -22 - t * 96;
    g.lineStyle(3, wood, 0.9);
    g.lineBetween(x - 9, y, x + 9, y - 3);
  }

  // palm crown
  const crownX = -60;
  const crownY = -122;
  leaf(g, crownX, crownY, -2.7, 62, leafDark);
  leaf(g, crownX, crownY, -2.2, 78, leafColor);
  leaf(g, crownX, crownY, -1.6, 88, leafDark);
  leaf(g, crownX, crownY, -1.0, 86, leafColor);
  leaf(g, crownX, crownY, -0.4, 80, leafDark);
  leaf(g, crownX, crownY, 0.2, 70, leafColor);
  leaf(g, crownX, crownY, Math.PI, 58, leafDark);
  g.fillStyle(woodDark, 1);
  g.fillCircle(crownX + 5, crownY + 9, 8);
  g.fillCircle(crownX - 9, crownY + 13, 7);

  // little barrel
  g.fillStyle(woodDark, 1);
  g.fillRoundedRect(42, -12, 40, 42, 8);
  g.fillStyle(wood, 1);
  g.fillRoundedRect(45, -10, 34, 38, 7);
  g.lineStyle(3, 0x3a2410, 0.6);
  g.lineBetween(45, 4, 79, 4);
  g.lineBetween(45, 18, 79, 18);

  // icon badge
  const badgeX = 4;
  const badgeY = -84;
  g.fillStyle(0x04121f, 0.25);
  g.fillCircle(badgeX, badgeY + 6, 36);
  g.fillStyle(COLORS.cream, 1);
  g.fillCircle(badgeX, badgeY, 36);
  g.fillStyle(accentDark, 1);
  g.fillCircle(badgeX, badgeY, 30);
  g.fillStyle(accent, 1);
  g.fillCircle(badgeX, badgeY, 25);

  if (opts.icon === 'letter') {
    const glyph = scene.add
      .text(badgeX, badgeY - 2, opts.glyph ?? 'ش', {
        fontFamily: "'Cairo', system-ui, sans-serif",
        fontSize: '34px',
        fontStyle: '700',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    container.add(glyph);
  } else if (opts.icon === 'coin') {
    g.fillStyle(COLORS.goldLight, 1);
    g.fillCircle(badgeX, badgeY, 16);
    g.fillStyle(COLORS.gold, 1);
    g.fillCircle(badgeX, badgeY, 12);
    g.fillStyle(COLORS.goldDark, 1);
    g.fillCircle(badgeX, badgeY, 5);
  } else if (opts.icon === 'shape') {
    const points: Phaser.Geom.Point[] = [];
    for (let i = 0; i < 10; i += 1) {
      const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 18 : 8;
      points.push(new Phaser.Geom.Point(badgeX + Math.cos(angle) * r, badgeY + Math.sin(angle) * r));
    }
    g.fillStyle(COLORS.goldLight, 1);
    g.fillPoints(points, true);
  } else if (opts.icon === 'word') {
    g.fillStyle(COLORS.cream, 1);
    g.fillRoundedRect(badgeX - 20, badgeY - 14, 40, 30, 5);
    g.fillStyle(COLORS.goldLight, 1);
    g.fillRoundedRect(badgeX - 17, badgeY - 11, 15, 24, 3);
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(badgeX + 2, badgeY - 11, 15, 24, 3);
    g.lineStyle(2, COLORS.woodDark, 0.55);
    g.lineBetween(badgeX - 13, badgeY - 5, badgeX - 6, badgeY - 5);
    g.lineBetween(badgeX - 13, badgeY + 1, badgeX - 6, badgeY + 1);
    g.lineBetween(badgeX + 6, badgeY - 5, badgeX + 13, badgeY - 5);
    g.lineBetween(badgeX + 6, badgeY + 1, badgeX + 13, badgeY + 1);
  } else {
    const mark = scene.add
      .text(badgeX, badgeY - 2, '؟', {
        fontFamily: "'Cairo', system-ui, sans-serif",
        fontSize: '40px',
        fontStyle: '700',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    container.add(mark);
  }

  if (locked) {
    // padlock badge
    const lockX = 62;
    const lockY = -40;
    g.fillStyle(0x04121f, 0.28);
    g.fillCircle(lockX, lockY + 4, 26);
    g.fillStyle(COLORS.greyLight, 1);
    g.fillCircle(lockX, lockY, 26);
    g.fillStyle(COLORS.greyDark, 1);
    g.fillRoundedRect(lockX - 14, lockY - 2, 28, 22, 6);
    g.lineStyle(5, COLORS.greyDark, 1);
    g.beginPath();
    g.arc(lockX, lockY - 2, 9, Math.PI, 0);
    g.strokePath();
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(lockX, lockY + 8, 3.5);
  }

  return container;
}
