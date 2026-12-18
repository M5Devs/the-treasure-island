import Phaser from 'phaser';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../config/game';
import { ChunkyCard } from './card';
import { drawIcon, makeButton, type IconKind } from './button';
import { COLORS, hex, shade } from './theme';
import { getLang, setLang, t, textStyle } from '../i18n';
import { sfx } from '../core/audio';
import { DIFFICULTIES, getDifficulty, setDifficulty, type Difficulty } from '../core/settings';
import { openDialog } from './dialog';
import { resetProgress } from '../core/progress';

export interface SettingsOptions {
  /** Called after the language was switched so the caller can rebuild its scene. */
  onLanguageChange: () => void;
  /** Called after progress was wiped. */
  onReset: () => void;
}

const PANEL_WIDTH = 900;
const PANEL_HEIGHT = 640;

const DIFFICULTY_FILL: Record<Difficulty, number> = {
  easy: COLORS.green,
  medium: COLORS.blue,
  hard: COLORS.red,
};

function difficultyHintKey(difficulty: Difficulty) {
  return `settings.${difficulty}Hint` as const;
}

function makeAudioToggle(
  scene: Phaser.Scene,
  opts: {
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
    icon: IconKind;
    active: boolean;
    name: string;
    onClick: () => void;
  },
): ChunkyCard {
  const fill = opts.active ? COLORS.teal : COLORS.greyLight;
  const card = new ChunkyCard(scene, {
    x: opts.x,
    y: opts.y,
    width: opts.width,
    height: opts.height,
    fill,
    fillDark: shade(fill, -0.3),
    name: opts.name,
    onClick: opts.onClick,
  });
  const icon = scene.add.graphics();
  drawIcon(icon, opts.icon, 34, opts.active ? 0xffffff : COLORS.inkSoft);
  icon.setPosition(-opts.width / 2 + 44, 0);
  card.content.add(icon);

  const label = scene.add
    .text(-opts.width / 2 + 76, 0, opts.label, textStyle(22, opts.active ? '#ffffff' : hex(COLORS.ink)))
    .setOrigin(0, 0.5);
  card.content.add(label);

  const state = scene.add
    .text(opts.width / 2 - 22, 0, t(opts.active ? 'settings.on' : 'settings.off'), textStyle(16, opts.active ? '#eafffb' : '#5b7280'))
    .setOrigin(1, 0.5);
  card.content.add(state);

  const dot = scene.add.graphics();
  dot.fillStyle(opts.active ? 0xffffff : COLORS.greyDark, 0.9);
  dot.fillCircle(opts.width / 2 - 16, -22, 6);
  card.content.add(dot);
  return card;
}

export function openSettings(scene: Phaser.Scene, opts: SettingsOptions): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0).setDepth(1500);
  const blocker = scene.add
    .rectangle(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT, 0x04121f, 0.66)
    .setOrigin(0)
    .setInteractive();
  layer.add(blocker);

  const panel = scene.add.container(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2 - 6);
  layer.add(panel);

  const render = (): void => {
    panel.removeAll(true);

    const g = scene.add.graphics();
    g.fillStyle(0x04121f, 0.35);
    g.fillRoundedRect(-PANEL_WIDTH / 2 + 8, -PANEL_HEIGHT / 2 + 16, PANEL_WIDTH, PANEL_HEIGHT, 42);
    g.fillStyle(COLORS.woodDark, 1);
    g.fillRoundedRect(-PANEL_WIDTH / 2, -PANEL_HEIGHT / 2 + 10, PANEL_WIDTH, PANEL_HEIGHT, 42);
    g.fillStyle(COLORS.cream, 1);
    g.fillRoundedRect(-PANEL_WIDTH / 2 + 7, -PANEL_HEIGHT / 2, PANEL_WIDTH - 14, PANEL_HEIGHT - 14, 38);
    g.fillStyle(COLORS.gold, 1);
    g.fillRoundedRect(-PANEL_WIDTH / 2 + 26, -PANEL_HEIGHT / 2 + 14, PANEL_WIDTH - 52, 10, 5);
    panel.add(g);

    panel.add(
      scene.add.text(0, -PANEL_HEIGHT / 2 + 62, t('settings.title'), textStyle(42, hex(COLORS.ink))).setOrigin(0.5),
    );

    panel.add(
      scene.add
        .text(0, -PANEL_HEIGHT / 2 + 116, t('settings.difficulty'), textStyle(22, hex(COLORS.inkSoft)))
        .setOrigin(0.5),
    );

    const difficulty = getDifficulty();
    DIFFICULTIES.forEach((value, index) => {
      const active = value === difficulty;
      const card = makeButton(scene, {
        x: (index - 1) * 258,
        y: -PANEL_HEIGHT / 2 + 180,
        width: 236,
        height: 80,
        label: t(`settings.${value}` as const),
        fill: active ? DIFFICULTY_FILL[value] : COLORS.greyLight,
        textColor: active ? '#ffffff' : hex(COLORS.ink),
        fontSize: 30,
        name: `settings:difficulty:${value}`,
        onClick: () => {
          if (getDifficulty() === value) return;
          setDifficulty(value);
          sfx.play('pop');
          render();
        },
      });
      if (active) {
        const check = scene.add.graphics();
        check.lineStyle(5, 0xffffff, 1);
        check.beginPath();
        check.moveTo(-96, -6);
        check.lineTo(-86, 6);
        check.lineTo(-66, -18);
        check.strokePath();
        card.content.add(check);
      }
      panel.add(card);
    });

    panel.add(
      scene.add
        .text(0, -PANEL_HEIGHT / 2 + 244, t(difficultyHintKey(difficulty)), {
          ...textStyle(19, hex(COLORS.inkSoft)),
          wordWrap: { width: 760, useAdvancedWrap: true },
          lineSpacing: 4,
        })
        .setOrigin(0.5),
    );

    const divider = scene.add.graphics();
    divider.fillStyle(COLORS.creamDark, 1);
    divider.fillRoundedRect(-360, -PANEL_HEIGHT / 2 + 288, 720, 4, 2);
    panel.add(divider);

    panel.add(
      scene.add
        .text(0, -PANEL_HEIGHT / 2 + 316, t('settings.audio'), textStyle(22, hex(COLORS.inkSoft)))
        .setOrigin(0.5),
    );

    const toggleY = -PANEL_HEIGHT / 2 + 376;
    panel.add(
      makeAudioToggle(scene, {
        x: -158,
        y: toggleY,
        width: 292,
        height: 76,
        label: t('settings.sfx'),
        icon: sfx.isMuted() ? 'sound-off' : 'sound-on',
        active: !sfx.isMuted(),
        name: 'settings:sfx',
        onClick: () => {
          sfx.toggleMuted();
          if (!sfx.isMuted()) sfx.play('click');
          render();
        },
      }),
    );
    panel.add(
      makeAudioToggle(scene, {
        x: 158,
        y: toggleY,
        width: 292,
        height: 76,
        label: t('settings.ambient'),
        icon: 'music',
        active: sfx.isAmbientOn(),
        name: 'settings:ambient',
        onClick: () => {
          sfx.toggleAmbient();
          sfx.play('pop');
          render();
        },
      }),
    );

    panel.add(
      scene.add
        .text(0, -PANEL_HEIGHT / 2 + 438, t('settings.language'), textStyle(22, hex(COLORS.inkSoft)))
        .setOrigin(0.5),
    );

    const lang = getLang();
    const languageOptions = [
      { code: 'ar' as const, label: 'العربية' },
      { code: 'en' as const, label: 'English' },
    ];
    languageOptions.forEach((option, index) => {
      const active = lang === option.code;
      panel.add(
        makeButton(scene, {
          x: (index === 0 ? -1 : 1) * 86,
          y: -PANEL_HEIGHT / 2 + 486,
          width: 156,
          height: 58,
          label: option.label,
          fill: active ? COLORS.gold : COLORS.greyLight,
          textColor: active ? hex(COLORS.ink) : hex(COLORS.inkSoft),
          fontSize: 24,
          name: `settings:lang:${option.code}`,
          onClick: () => {
            if (getLang() === option.code) return;
            setLang(option.code);
            sfx.play('pop');
            layer.destroy(true);
            opts.onLanguageChange();
          },
        }),
      );
    });

    panel.add(
      makeButton(scene, {
        x: -190,
        y: PANEL_HEIGHT / 2 - 56,
        width: 300,
        height: 62,
        label: t('settings.reset'),
        fill: COLORS.red,
        textColor: '#ffffff',
        fontSize: 22,
        name: 'settings:reset',
        onClick: () => {
          sfx.play('click');
          openDialog(scene, {
            title: t('map.resetTitle'),
            body: t('map.resetBody'),
            confirmLabel: t('map.resetConfirm'),
            cancelLabel: t('map.cancel'),
            tone: 'danger',
            onConfirm: () => {
              resetProgress();
              layer.destroy(true);
              opts.onReset();
            },
          });
        },
      }),
    );

    panel.add(
      makeButton(scene, {
        x: 210,
        y: PANEL_HEIGHT / 2 - 56,
        width: 240,
        height: 62,
        label: t('settings.close'),
        fill: COLORS.gold,
        fontSize: 26,
        name: 'settings:close',
        onClick: () => {
          sfx.play('click');
          layer.destroy(true);
        },
      }),
    );
  };

  render();
  panel.setScale(0.9);
  panel.setAlpha(0);
  scene.tweens.add({ targets: panel, scaleX: 1, scaleY: 1, alpha: 1, duration: 220, ease: 'Back.Out' });
  return layer;
}
