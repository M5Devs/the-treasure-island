import Phaser from 'phaser';
import { shapePoints, type ShapeId } from '../core/shapes';
import { shade } from '../ui/theme';

export function createShapeArt(
  scene: Phaser.Scene,
  id: ShapeId,
  radius: number,
  color: number,
): Phaser.GameObjects.Container {
  const container = scene.add.container(0, 0);
  const g = scene.add.graphics();

  const shadow = shapePoints(id, radius).map((p) => new Phaser.Geom.Point(p.x + 3, p.y + 6));
  g.fillStyle(0x04121f, 0.2);
  g.fillPoints(shadow, true);

  g.fillStyle(shade(color, -0.35), 1);
  g.fillPoints(shapePoints(id, radius), true);

  g.fillStyle(color, 1);
  const inner = shapePoints(id, radius * 0.9);
  g.fillPoints(inner.map((p) => new Phaser.Geom.Point(p.x, p.y - radius * 0.06)), true);

  g.fillStyle(shade(color, 0.55), 0.75);
  const highlight = shapePoints(id, radius * 0.34);
  g.fillPoints(highlight.map((p) => new Phaser.Geom.Point(p.x - radius * 0.18, p.y - radius * 0.28)), true);

  container.add(g);
  return container;
}
