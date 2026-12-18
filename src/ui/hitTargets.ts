import Phaser from 'phaser';

export interface HitTarget {
  name: string;
  object: Phaser.GameObjects.Container;
  width: number;
  height: number;
}

/** Tracks interactive widgets so automated checks can hit their true visual bounds. */
export function trackHitTarget(
  scene: Phaser.Scene,
  name: string,
  object: Phaser.GameObjects.Container,
  width: number,
  height: number,
): void {
  const list = (scene.data.get('hitTargets') as HitTarget[] | undefined) ?? [];
  list.push({ name, object, width, height });
  scene.data.set('hitTargets', list);
}
