import Phaser from 'phaser';
import { COLORS } from '../ui/theme';

export interface Boat {
  container: Phaser.GameObjects.Container;
  visual: Phaser.GameObjects.Container;
}

/** Builds the pirate boat. Origin sits on the waterline, bow pointing right. */
export function createBoat(scene: Phaser.Scene): Boat {
  const container = scene.add.container(0, 0);
  const visual = scene.add.container(0, 0);
  container.add(visual);

  const wake = scene.add.graphics();
  wake.fillStyle(0xffffff, 0.35);
  wake.fillEllipse(-86, 24, 70, 18);
  wake.fillStyle(0xffffff, 0.2);
  wake.fillEllipse(-104, 30, 90, 20);
  visual.add(wake);
  scene.tweens.add({ targets: wake, alpha: 0.55, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

  const g = scene.add.graphics();
  visual.add(g);

  // hull
  g.fillStyle(0x04121f, 0.25);
  g.fillEllipse(0, 40, 156, 22);
  g.fillStyle(COLORS.woodDark, 1);
  g.fillPoints(
    [
      new Phaser.Geom.Point(-72, 4),
      new Phaser.Geom.Point(78, 4),
      new Phaser.Geom.Point(58, 40),
      new Phaser.Geom.Point(-52, 40),
    ],
    true,
  );
  g.fillStyle(COLORS.wood, 1);
  g.fillPoints(
    [
      new Phaser.Geom.Point(-70, 2),
      new Phaser.Geom.Point(76, 2),
      new Phaser.Geom.Point(56, 30),
      new Phaser.Geom.Point(-50, 30),
    ],
    true,
  );
  // deck stripe
  g.fillStyle(COLORS.woodLight, 1);
  g.fillPoints(
    [
      new Phaser.Geom.Point(-66, 2),
      new Phaser.Geom.Point(72, 2),
      new Phaser.Geom.Point(64, 12),
      new Phaser.Geom.Point(-58, 12),
    ],
    true,
  );
  // portholes
  [-34, 0, 34].forEach((x) => {
    g.fillStyle(COLORS.goldDark, 1);
    g.fillCircle(x, 20, 7);
    g.fillStyle(COLORS.goldLight, 1);
    g.fillCircle(x, 20, 4.5);
  });

  // mast
  g.fillStyle(COLORS.woodDark, 1);
  g.fillRoundedRect(-4, -118, 8, 122, 3);
  g.fillStyle(COLORS.wood, 1);
  g.fillRoundedRect(-2, -116, 4, 118, 2);

  // main sail (cream with baked shade band)
  g.fillStyle(COLORS.cream, 1);
  g.fillPoints(
    [
      new Phaser.Geom.Point(6, -108),
      new Phaser.Geom.Point(6, -10),
      new Phaser.Geom.Point(66, -26),
    ],
    true,
  );
  g.fillStyle(COLORS.creamDark, 1);
  g.fillPoints(
    [
      new Phaser.Geom.Point(6, -10),
      new Phaser.Geom.Point(66, -26),
      new Phaser.Geom.Point(60, -16),
    ],
    true,
  );
  // front sail
  g.fillStyle(0xfffdf4, 1);
  g.fillPoints(
    [
      new Phaser.Geom.Point(-6, -96),
      new Phaser.Geom.Point(-6, -12),
      new Phaser.Geom.Point(-52, -22),
    ],
    true,
  );
  g.lineStyle(3, 0x8a7a5a, 0.5);
  g.lineBetween(6, -60, 42, -52);

  // pirate flag
  g.fillStyle(COLORS.redDark, 1);
  g.fillPoints(
    [
      new Phaser.Geom.Point(-4, -126),
      new Phaser.Geom.Point(34, -118),
      new Phaser.Geom.Point(-4, -106),
    ],
    true,
  );
  g.fillStyle(0xffffff, 1);
  g.fillCircle(10, -117, 6);
  g.fillStyle(0x1b1b1b, 1);
  g.fillCircle(8, -118, 1.6);
  g.fillCircle(12, -118, 1.6);

  // little pirate at the helm
  g.fillStyle(0x2b2b2b, 1);
  g.fillCircle(-30, -16, 7);
  g.fillStyle(COLORS.red, 1);
  g.fillCircle(-30, -16, 5);
  g.fillStyle(0xffffff, 1);
  g.fillCircle(-30, -16, 2);

  scene.tweens.add({
    targets: visual,
    y: 5,
    angle: 1.4,
    duration: 1600,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut',
  });

  return { container, visual };
}

/** Moves the boat along a curve from `from` to `to` (0..1). */
export function sailAlong(
  scene: Phaser.Scene,
  boat: Boat,
  curve: Phaser.Curves.Spline,
  from: number,
  to: number,
  duration: number,
  onComplete?: () => void,
  onProgress?: (t: number) => void,
): Phaser.Tweens.Tween {
  const state = { t: from };
  const apply = () => {
    const point = curve.getPoint(state.t);
    const tangent = curve.getTangent(state.t);
    boat.container.setPosition(point.x, point.y);
    boat.container.setRotation(Math.atan2(tangent.y, tangent.x));
  };
  apply();
  return scene.tweens.add({
    targets: state,
    t: to,
    duration,
    ease: 'Sine.InOut',
    onUpdate: () => {
      apply();
      onProgress?.(state.t);
    },
    onComplete: () => {
      apply();
      onComplete?.();
    },
  });
}
