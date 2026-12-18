import Phaser from 'phaser';
import { DESIGN_HEIGHT, DESIGN_WIDTH, STAGES_PER_ISLAND } from '../config/game';
import { ChunkyCard } from './card';
import { makeButton, drawIcon } from './button';
import { makePill } from './pill';
import { createStarRow } from './stars';
import { COLORS, hex } from './theme';
import { digits, t, textStyle, type TKey } from '../i18n';
import { sfx } from '../core/audio';
import { getDifficulty } from '../core/settings';
import { stageStars, stageUnlocked, type Progress } from '../core/progress';
import type { IslandDef } from '../core/islands';
import { showToast } from './dialog';

export interface StageSelectOptions {
  island: IslandDef;
  progress: Progress;
  onPick: (stage: number) => void;
}

const PANEL_WIDTH = 980;
const PANEL_HEIGHT = 560;

function stageDescriptionKey(island: IslandDef, stage: number): TKey {
  return `stage.${island.id}.s${stage}` as TKey;
}

/** Overlay with the three stages of an island, their stars and lock state. */
export function openStageSelector(scene: Phaser.Scene, opts: StageSelectOptions): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0).setDepth(1600);
  const blocker = scene.add
    .rectangle(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT, 0x04121f, 0.66)
    .setOrigin(0)
    .setInteractive();
  layer.add(blocker);

  const panel = scene.add.container(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2 + 4);
  layer.add(panel);

  const g = scene.add.graphics();
  g.fillStyle(0x04121f, 0.35);
  g.fillRoundedRect(-PANEL_WIDTH / 2 + 8, -PANEL_HEIGHT / 2 + 16, PANEL_WIDTH, PANEL_HEIGHT, 42);
  g.fillStyle(COLORS.woodDark, 1);
  g.fillRoundedRect(-PANEL_WIDTH / 2, -PANEL_HEIGHT / 2 + 10, PANEL_WIDTH, PANEL_HEIGHT, 42);
  g.fillStyle(COLORS.cream, 1);
  g.fillRoundedRect(-PANEL_WIDTH / 2 + 7, -PANEL_HEIGHT / 2, PANEL_WIDTH - 14, PANEL_HEIGHT - 14, 38);
  g.fillStyle(opts.island.accent, 1);
  g.fillRoundedRect(-PANEL_WIDTH / 2 + 26, -PANEL_HEIGHT / 2 + 14, PANEL_WIDTH - 52, 10, 5);
  panel.add(g);

  panel.add(
    scene.add
      .text(0, -PANEL_HEIGHT / 2 + 58, t(opts.island.nameKey), textStyle(38, hex(COLORS.ink)))
      .setOrigin(0.5),
  );

  const difficulty = getDifficulty();
  const badge = makePill(scene, 0, -PANEL_HEIGHT / 2 + 108, `${t('settings.difficulty')}: ${t(`settings.${difficulty}` as TKey)}`, {
    fill: COLORS.teal,
    textColor: '#ffffff',
    fontSize: 20,
    height: 44,
    paddingX: 40,
  });
  panel.add(badge);

  for (let stage = 1; stage <= STAGES_PER_ISLAND; stage += 1) {
    const unlocked = stageUnlocked(opts.progress, opts.island.id, stage);
    const stars = stageStars(opts.progress, opts.island.id, stage);
    const x = (stage - 2) * 300;
    const y = 10;

    const card = new ChunkyCard(scene, {
      x,
      y,
      width: 268,
      height: 268,
      fill: unlocked ? COLORS.cream : COLORS.greyLight,
      fillDark: unlocked ? COLORS.creamDark : COLORS.grey,
      name: `stage:${opts.island.id}:${stage}`,
      onClick: () => {
        if (!stageUnlocked(opts.progress, opts.island.id, stage)) {
          sfx.play('wrong');
          card.shake();
          showToast(scene, t('stage.lockedHint'), 'warn');
          return;
        }
        sfx.play('pop');
        layer.destroy(true);
        opts.onPick(stage);
      },
    });
    panel.add(card);

    const circle = scene.add.graphics();
    circle.fillStyle(unlocked ? opts.island.accentDark : COLORS.greyDark, 1);
    circle.fillCircle(0, -72, 46);
    circle.fillStyle(unlocked ? opts.island.accent : COLORS.grey, 1);
    circle.fillCircle(0, -76, 42);
    circle.fillStyle(0xffffff, 0.18);
    circle.fillEllipse(0, -92, 54, 22);
    card.content.add(circle);

    if (unlocked) {
      const number = scene.add
        .text(0, -77, digits(stage), textStyle(48, '#ffffff'))
        .setOrigin(0.5);
      card.content.add(number);
    } else {
      const lock = scene.add.graphics();
      drawIcon(lock, 'lock', 40, 0xffffff);
      lock.setPosition(0, -77);
      card.content.add(lock);
    }

    const title = scene.add
      .text(0, -16, t('stage.label', { n: digits(stage) }), textStyle(24, hex(unlocked ? COLORS.ink : COLORS.inkSoft)))
      .setOrigin(0.5);
    card.content.add(title);

    const description = scene.add
      .text(0, 24, t(stageDescriptionKey(opts.island, stage)), {
        ...textStyle(18, hex(COLORS.inkSoft)),
        wordWrap: { width: 232, useAdvancedWrap: true },
        lineSpacing: 3,
      })
      .setOrigin(0.5);
    card.content.add(description);

    const starRow = createStarRow(scene, stars, 3, 15, 8);
    starRow.setPosition(0, 94);
    card.content.add(starRow);

    if (!unlocked) {
      const veil = scene.add.graphics();
      veil.fillStyle(COLORS.greyDark, 0.12);
      veil.fillRoundedRect(-134, -128, 268, 252, 24);
      card.content.add(veil);
    }
  }

  panel.add(
    makeButton(scene, {
      x: 0,
      y: PANEL_HEIGHT / 2 - 58,
      width: 240,
      height: 62,
      label: t('settings.close'),
      fill: COLORS.gold,
      fontSize: 26,
      name: 'stages:close',
      onClick: () => {
        sfx.play('click');
        layer.destroy(true);
      },
    }),
  );

  panel.setScale(0.9);
  panel.setAlpha(0);
  scene.tweens.add({ targets: panel, scaleX: 1, scaleY: 1, alpha: 1, duration: 220, ease: 'Back.Out' });
  return layer;
}
