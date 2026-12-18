import Phaser from 'phaser';
import { COLORS, RADIUS, shade } from './theme';
import { sfx } from '../core/audio';
import { trackHitTarget } from './hitTargets';

export interface CardOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  fill?: number;
  fillDark?: number;
  radius?: number;
  name?: string;
  onClick?: () => void;
  interactive?: boolean;
  track?: boolean;
}

export class ChunkyCard extends Phaser.GameObjects.Container {
  readonly content: Phaser.GameObjects.Container;
  readonly cardWidth: number;
  readonly cardHeight: number;

  private readonly plate: Phaser.GameObjects.Graphics;
  private readonly baseFill: number;
  private readonly baseFillDark: number;
  private readonly radius: number;
  private enabled = true;
  private readonly baseY: number;

  constructor(scene: Phaser.Scene, opts: CardOptions) {
    super(scene, opts.x, opts.y);
    this.cardWidth = opts.width;
    this.cardHeight = opts.height;
    this.baseFill = opts.fill ?? COLORS.cream;
    this.baseFillDark = opts.fillDark ?? shade(this.baseFill, -0.28);
    this.radius = opts.radius ?? RADIUS;
    this.baseY = opts.y;

    this.plate = scene.add.graphics();
    this.add(this.plate);
    this.drawPlate(this.baseFill, this.baseFillDark);

    this.content = scene.add.container(0, 0);
    this.add(this.content);

    const hitWidth = opts.width + 14;
    const hitHeight = opts.height + 22;
    this.setSize(hitWidth, hitHeight);
    if (opts.interactive !== false) {
      this.setInteractive(
        new Phaser.Geom.Rectangle(0, 0, hitWidth, hitHeight),
        Phaser.Geom.Rectangle.Contains,
      );
      if (this.input) this.input.cursor = 'pointer';
      this.on('pointerdown', this.onDown, this);
      this.on('pointerup', this.onUp, this);
      this.on('pointerout', this.onOut, this);
      this.on('pointerupoutside', this.onOut, this);
      if (opts.onClick) {
        this.on('pointerup', () => {
          if (this.enabled) opts.onClick?.();
        });
      }
    }
    if (opts.name) this.setName(opts.name);
    if (opts.track !== false) {
      trackHitTarget(scene, opts.name ?? 'card', this, opts.width, opts.height);
    }
    scene.add.existing(this);
  }

  private drawPlate(fill: number, fillDark: number): void {
    const w = this.cardWidth;
    const h = this.cardHeight;
    const r = this.radius;
    const g = this.plate;
    g.clear();
    // soft drop shadow
    g.fillStyle(0x04121f, 0.22);
    g.fillRoundedRect(-w / 2, -h / 2 + 10, w, h, r);
    // dark base gives the chunky 3D lip
    g.fillStyle(fillDark, 1);
    g.fillRoundedRect(-w / 2, -h / 2 + 8, w, h, r);
    // face
    g.fillStyle(fill, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h - 6, r);
    // baked top highlight band (canvas-safe, no gradients)
    g.fillStyle(shade(fill, 0.35), 0.55);
    g.fillRoundedRect(-w / 2 + 12, -h / 2 + 10, w - 24, Math.max(10, h * 0.16), Math.min(r, 16));
    // outline
    g.lineStyle(3, shade(fill, -0.45), 0.55);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h - 6, r);
  }

  setEnabled(enabled: boolean): this {
    this.enabled = enabled;
    if (enabled) {
      this.drawPlate(this.baseFill, this.baseFillDark);
      if (this.input) this.input.enabled = true;
      this.setAlpha(1);
    } else {
      this.drawPlate(COLORS.greyLight, COLORS.grey);
      if (this.input) this.input.enabled = false;
      this.setAlpha(0.96);
    }
    return this;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  pulse(scale = 1.06, duration = 160): void {
    this.scene.tweens.add({
      targets: this,
      scaleX: scale,
      scaleY: scale,
      duration,
      yoyo: true,
      ease: 'Quad.Out',
    });
  }

  shake(): void {
    const x0 = this.x;
    this.scene.tweens.add({
      targets: this,
      x: x0 - 10,
      duration: 55,
      yoyo: true,
      repeat: 3,
      ease: 'Sine.InOut',
      onComplete: () => {
        this.x = x0;
      },
    });
  }

  private onDown(): void {
    if (!this.enabled) return;
    sfx.play('click');
    this.scene.tweens.add({ targets: this, scaleX: 0.965, scaleY: 0.965, y: this.baseY + 4, duration: 70 });
  }

  private onUp(): void {
    if (!this.enabled) return;
    this.scene.tweens.add({ targets: this, scaleX: 1, scaleY: 1, y: this.baseY, duration: 110, ease: 'Back.Out' });
  }

  private onOut(): void {
    if (!this.enabled) return;
    this.scene.tweens.add({ targets: this, scaleX: 1, scaleY: 1, y: this.baseY, duration: 90 });
  }
}
