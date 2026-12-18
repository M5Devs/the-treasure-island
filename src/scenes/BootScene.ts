import Phaser from 'phaser';
import { SCENE_KEYS } from '../config/game';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_KEYS.boot });
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#071f33');
    void this.waitForFonts();
  }

  private async waitForFonts(): Promise<void> {
    const fonts = (async () => {
      await Promise.all([
        document.fonts.load('700 64px Cairo', 'شمس'),
        document.fonts.load('400 32px Cairo', 'Treasure'),
      ]);
      await document.fonts.ready;
    })().catch(() => undefined);
    // Never let a stalled font request block the game.
    await Promise.race([fonts, new Promise((resolve) => setTimeout(resolve, 2500))]);
    this.scene.start(SCENE_KEYS.map);
  }
}
