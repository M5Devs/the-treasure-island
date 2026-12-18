import Phaser from 'phaser';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../config/game';
import { COLORS, hex, shade } from './theme';
import { makeButton } from './button';
import { textStyle } from '../i18n';
import { sfx } from '../core/audio';

export interface DialogOptions {
  title: string;
  body?: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'danger' | 'gold';
  onConfirm: () => void;
  onCancel?: () => void;
}

export function openDialog(scene: Phaser.Scene, opts: DialogOptions): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0).setDepth(2000);
  const blocker = scene.add
    .rectangle(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT, 0x04121f, 0.62)
    .setOrigin(0)
    .setInteractive();
  layer.add(blocker);

  const panel = scene.add.container(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2);
  layer.add(panel);

  const width = 640;
  const height = opts.body ? 360 : 300;
  const g = scene.add.graphics();
  g.fillStyle(0x04121f, 0.3);
  g.fillRoundedRect(-width / 2 + 6, -height / 2 + 14, width, height, 34);
  g.fillStyle(COLORS.woodDark, 1);
  g.fillRoundedRect(-width / 2, -height / 2 + 8, width, height, 34);
  g.fillStyle(COLORS.cream, 1);
  g.fillRoundedRect(-width / 2 + 6, -height / 2, width - 12, height - 12, 30);
  g.fillStyle(COLORS.creamDark, 1);
  g.fillRoundedRect(-width / 2 + 22, -height / 2 + 16, width - 44, 8, 4);
  panel.add(g);

  const title = scene.add
    .text(0, -height / 2 + 58, opts.title, textStyle(38, hex(COLORS.ink)))
    .setOrigin(0.5);
  panel.add(title);

  if (opts.body) {
    const body = scene.add
      .text(0, -height / 2 + 128, opts.body, {
        ...textStyle(24, hex(COLORS.inkSoft)),
        wordWrap: { width: width - 100, useAdvancedWrap: true },
        lineSpacing: 6,
      })
      .setOrigin(0.5);
    panel.add(body);
  }

  const close = (callback?: () => void) => {
    sfx.play('click');
    scene.tweens.add({
      targets: panel,
      scaleX: 0.9,
      scaleY: 0.9,
      alpha: 0,
      duration: 140,
      onComplete: () => {
        layer.destroy(true);
        callback?.();
      },
    });
  };

  const buttonY = height / 2 - 74;
  const confirmFill = opts.tone === 'danger' ? COLORS.red : COLORS.gold;
  const confirmText = opts.tone === 'danger' ? '#ffffff' : hex(COLORS.ink);
  if (opts.cancelLabel) {
    const cancelCard = makeButton(scene, {
      x: -150,
      y: buttonY,
      width: 220,
      height: 72,
      label: opts.cancelLabel,
      fill: COLORS.greyLight,
      name: 'dialog:cancel',
      onClick: () => close(opts.onCancel),
    });
    panel.add(cancelCard);
    const confirmCard = makeButton(scene, {
      x: 150,
      y: buttonY,
      width: 220,
      height: 72,
      label: opts.confirmLabel,
      fill: confirmFill,
      textColor: confirmText,
      name: 'dialog:confirm',
      onClick: () => close(opts.onConfirm),
    });
    panel.add(confirmCard);
  } else {
    const confirmCard = makeButton(scene, {
      x: 0,
      y: buttonY,
      width: 260,
      height: 76,
      label: opts.confirmLabel,
      fill: confirmFill,
      textColor: confirmText,
      name: 'dialog:confirm',
      onClick: () => close(opts.onConfirm),
    });
    panel.add(confirmCard);
  }

  panel.setScale(0.85);
  panel.setAlpha(0);
  scene.tweens.add({ targets: panel, scaleX: 1, scaleY: 1, alpha: 1, duration: 220, ease: 'Back.Out' });
  return layer;
}

export function showToast(scene: Phaser.Scene, message: string, tone: 'info' | 'warn' = 'info'): void {
  const y = DESIGN_HEIGHT - 96;
  const container = scene.add.container(DESIGN_WIDTH / 2, y).setDepth(1800);
  const text = scene.add
    .text(0, 0, message, textStyle(24, '#ffffff'))
    .setOrigin(0.5);
  const width = text.width + 56;
  const g = scene.add.graphics();
  g.fillStyle(0x04121f, 0.35);
  g.fillRoundedRect(-width / 2, -28, width, 62, 31);
  g.fillStyle(tone === 'warn' ? COLORS.redDark : COLORS.ink, 1);
  g.fillRoundedRect(-width / 2, -31, width, 60, 30);
  g.fillStyle(shade(tone === 'warn' ? COLORS.redDark : COLORS.ink, 0.25), 0.5);
  g.fillRoundedRect(-width / 2 + 16, -25, width - 32, 16, 8);
  container.add(g);
  container.add(text);
  container.setAlpha(0);
  scene.tweens.add({ targets: container, alpha: 1, y: y - 14, duration: 180 });
  scene.tweens.add({
    targets: container,
    alpha: 0,
    y: y - 34,
    delay: 1800,
    duration: 320,
    onComplete: () => container.destroy(true),
  });
}
