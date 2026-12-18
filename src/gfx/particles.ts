import Phaser from 'phaser';
import { COLORS } from '../ui/theme';

export function starBurst(scene: Phaser.Scene, x: number, y: number, count = 16): void {
  const palette = [COLORS.gold, COLORS.goldLight, 0xffffff, COLORS.teal];
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + Phaser.Math.FloatBetween(-0.2, 0.2);
    const distance = Phaser.Math.Between(60, 150);
    const size = Phaser.Math.Between(5, 11);
    const color = palette[i % palette.length];
    const particle = scene.add.graphics();
    particle.fillStyle(color, 1);
    if (i % 3 === 0) {
      // tiny star
      const pts: Phaser.Geom.Point[] = [];
      for (let p = 0; p < 10; p += 1) {
        const a = (p / 10) * Math.PI * 2 - Math.PI / 2;
        const r = p % 2 === 0 ? size : size * 0.45;
        pts.push(new Phaser.Geom.Point(Math.cos(a) * r, Math.sin(a) * r));
      }
      particle.fillPoints(pts, true);
    } else {
      particle.fillCircle(0, 0, size * 0.6);
    }
    particle.setPosition(x, y);
    particle.setDepth(900);
    scene.tweens.add({
      targets: particle,
      x: x + Math.cos(angle) * distance,
      y: y + Math.sin(angle) * distance - 30,
      angle: Phaser.Math.Between(-180, 180),
      alpha: 0,
      scaleX: 0.4,
      scaleY: 0.4,
      duration: Phaser.Math.Between(650, 1100),
      ease: 'Cubic.Out',
      onComplete: () => particle.destroy(),
    });
  }
}

export function confettiRain(scene: Phaser.Scene, count = 46): void {
  const palette = [COLORS.gold, COLORS.red, COLORS.teal, COLORS.purple, 0xffffff, COLORS.green];
  for (let i = 0; i < count; i += 1) {
    const width = Phaser.Math.Between(8, 14);
    const height = Phaser.Math.Between(12, 22);
    const piece = scene.add.rectangle(
      Phaser.Math.Between(40, 1240),
      Phaser.Math.Between(-120, -20),
      width,
      height,
      palette[i % palette.length],
      1,
    );
    piece.setDepth(1500);
    piece.setAngle(Phaser.Math.Between(0, 180));
    scene.tweens.add({
      targets: piece,
      y: 800,
      x: piece.x + Phaser.Math.Between(-120, 120),
      angle: piece.angle + Phaser.Math.Between(-540, 540),
      duration: Phaser.Math.Between(2200, 4200),
      delay: Phaser.Math.Between(0, 900),
      ease: 'Sine.In',
      onComplete: () => piece.destroy(),
    });
  }
}
