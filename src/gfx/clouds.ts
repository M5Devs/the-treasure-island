import Phaser from 'phaser';
import { DESIGN_WIDTH } from '../config/game';

export function createClouds(scene: Phaser.Scene, count = 5): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0);
  for (let i = 0; i < count; i += 1) {
    const cloud = scene.add.container(0, 0);
    const puffs = [
      { x: 0, y: 0, rx: 46, ry: 26 },
      { x: 40, y: 6, rx: 36, ry: 22 },
      { x: -40, y: 8, rx: 32, ry: 20 },
      { x: 12, y: -16, rx: 30, ry: 22 },
    ];
    const shadow = scene.add.graphics();
    shadow.fillStyle(0x0a4368, 0.16);
    puffs.forEach((p) => shadow.fillEllipse(p.x, p.y + 10, p.rx * 2, p.ry * 2));
    cloud.add(shadow);
    const body = scene.add.graphics();
    body.fillStyle(0xffffff, 0.92);
    puffs.forEach((p) => body.fillEllipse(p.x, p.y, p.rx * 2, p.ry * 2));
    body.fillStyle(0xdfeef7, 0.9);
    body.fillEllipse(0, 12, 116, 26);
    cloud.add(body);

    const scale = Phaser.Math.FloatBetween(0.55, 1.05);
    cloud.setScale(scale);
    cloud.setAlpha(Phaser.Math.FloatBetween(0.55, 0.9));
    cloud.y = Phaser.Math.Between(40, 210);
    cloud.x = Phaser.Math.Between(-200, DESIGN_WIDTH);
    layer.add(cloud);

    const duration = Phaser.Math.Between(38000, 68000);
    scene.tweens.add({
      targets: cloud,
      x: DESIGN_WIDTH + 220,
      duration,
      delay: Phaser.Math.Between(0, 12000),
      repeat: -1,
      onRepeat: () => {
        cloud.x = -220;
        cloud.y = Phaser.Math.Between(40, 210);
      },
    });
  }
  return layer;
}
