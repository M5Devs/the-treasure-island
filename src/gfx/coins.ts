import Phaser from 'phaser';
import { COLORS } from '../ui/theme';
import { starPoints } from '../ui/stars';

export function createCoin(scene: Phaser.Scene, size = 26): Phaser.GameObjects.Container {
  const coin = scene.add.container(0, 0);
  const g = scene.add.graphics();
  g.fillStyle(0x04121f, 0.2);
  g.fillCircle(2, size * 0.16, size);
  g.fillStyle(COLORS.goldDark, 1);
  g.fillCircle(0, 0, size);
  g.fillStyle(COLORS.gold, 1);
  g.fillCircle(0, -size * 0.06, size * 0.86);
  g.fillStyle(COLORS.goldLight, 1);
  g.fillCircle(-size * 0.2, -size * 0.28, size * 0.3);
  g.fillStyle(COLORS.goldDark, 1);
  g.fillPoints(starPoints(0, -size * 0.04, size * 0.45), true);
  coin.add(g);
  return coin;
}

export function createGem(scene: Phaser.Scene, size = 26, color = 0x4fd6c8): Phaser.GameObjects.Container {
  const gem = scene.add.container(0, 0);
  const g = scene.add.graphics();
  const s = size;
  g.fillStyle(0x04121f, 0.2);
  g.fillEllipse(2, s * 0.5, s * 1.4, s * 0.5);
  g.fillStyle(color, 1);
  g.fillPoints(
    [
      new Phaser.Geom.Point(0, -s),
      new Phaser.Geom.Point(s * 0.8, -s * 0.15),
      new Phaser.Geom.Point(0, s),
      new Phaser.Geom.Point(-s * 0.8, -s * 0.15),
    ],
    true,
  );
  g.fillStyle(0xffffff, 0.55);
  g.fillPoints(
    [
      new Phaser.Geom.Point(0, -s),
      new Phaser.Geom.Point(s * 0.3, -s * 0.2),
      new Phaser.Geom.Point(0, s * 0.1),
    ],
    true,
  );
  g.fillStyle(0xffffff, 0.25);
  g.fillPoints(
    [
      new Phaser.Geom.Point(0, -s),
      new Phaser.Geom.Point(-s * 0.3, -s * 0.2),
      new Phaser.Geom.Point(0, s * 0.1),
    ],
    true,
  );
  gem.add(g);
  return gem;
}
