import Phaser from 'phaser';
import { DESIGN_WIDTH } from '../config/game';

export function createSeagulls(scene: Phaser.Scene, count = 3): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0);
  for (let i = 0; i < count; i += 1) {
    const gull = scene.add.container(0, 0);
    const wings = scene.add.graphics();
    const draw = (lift: number) => {
      wings.clear();
      wings.lineStyle(4, 0x14384f, 0.85);
      wings.beginPath();
      wings.moveTo(-20, lift);
      wings.lineTo(-6, -2);
      wings.lineTo(6, -2);
      wings.lineTo(20, lift);
      wings.strokePath();
      wings.lineStyle(3, 0xffffff, 0.9);
      wings.beginPath();
      wings.moveTo(-20, lift - 2);
      wings.lineTo(-6, -4);
      wings.lineTo(6, -4);
      wings.lineTo(20, lift - 2);
      wings.strokePath();
    };
    draw(6);
    gull.add(wings);

    let wingUp = true;
    scene.time.addEvent({
      delay: Phaser.Math.Between(260, 420),
      loop: true,
      callback: () => {
        wingUp = !wingUp;
        draw(wingUp ? -6 : 8);
      },
    });

    const scale = Phaser.Math.FloatBetween(0.6, 1);
    gull.setScale(scale);
    gull.setAlpha(0.85);
    gull.y = Phaser.Math.Between(80, 250);
    gull.x = Phaser.Math.Between(0, DESIGN_WIDTH);
    layer.add(gull);

    scene.tweens.add({
      targets: gull,
      x: DESIGN_WIDTH + 120,
      duration: Phaser.Math.Between(26000, 44000),
      delay: Phaser.Math.Between(0, 9000),
      repeat: -1,
      onRepeat: () => {
        gull.x = -120;
        gull.y = Phaser.Math.Between(80, 250);
      },
    });
    scene.tweens.add({
      targets: gull,
      y: gull.y + Phaser.Math.Between(14, 30),
      duration: Phaser.Math.Between(1800, 3000),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }
  return layer;
}
