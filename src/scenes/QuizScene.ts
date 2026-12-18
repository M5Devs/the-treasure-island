import Phaser from 'phaser';
import { DESIGN_HEIGHT, DESIGN_WIDTH, SCENE_KEYS } from '../config/game';
import { createSea, type SeaLayer } from '../gfx/sea';
import { starBurst } from '../gfx/particles';
import { makeIconButton } from '../ui/button';
import { makePill } from '../ui/pill';
import { createLanguageButton, createSoundButton } from '../ui/toggles';
import { ChunkyCard } from '../ui/card';
import { celebrate } from '../ui/celebration';
import { COLORS, hex } from '../ui/theme';
import { digits, isRtl, t, textStyle, type TKey } from '../i18n';
import { recordResult, starsForMistakes, type IslandId } from '../core/progress';
import { sfx } from '../core/audio';

export interface QuizCarry {
  round?: number;
  mistakes?: number;
}

export abstract class QuizScene extends Phaser.Scene {
  protected abstract readonly islandId: IslandId;
  protected abstract readonly islandNameKey: TKey;
  protected abstract readonly totalRounds: number;
  protected abstract readonly accent: number;

  protected mistakes = 0;
  protected roundIndex = 0;
  protected locked = false;
  protected sea!: SeaLayer;
  protected roundLayer!: Phaser.GameObjects.Container;
  protected answerCards: ChunkyCard[] = [];
  protected feedbackY = DESIGN_HEIGHT - 78;

  private roundPill?: Phaser.GameObjects.Container;
  private progressGfx?: Phaser.GameObjects.Graphics;
  private feedback?: Phaser.GameObjects.Text;

  protected constructor(key: string) {
    super({ key });
  }

  create(data?: QuizCarry): void {
    this.mistakes = data?.mistakes ?? 0;
    this.roundIndex = data?.round ?? 0;
    this.locked = false;
    this.answerCards = [];
    this.sea = createSea(this);
    this.cameras.main.fadeIn(220, 4, 18, 31);
    this.buildHud();
    this.roundLayer = this.add.container(0, 0);
    this.startRound();
  }

  override update(time: number, delta: number): void {
    this.sea.update(time, delta);
  }

  private buildHud(): void {
    makeIconButton(this, {
      x: 64,
      y: 62,
      size: 64,
      icon: 'back',
      flip: isRtl(),
      name: 'hud:back',
      onClick: () => this.goMap(),
    });
    makePill(this, DESIGN_WIDTH / 2, 52, t(this.islandNameKey), {
      fill: this.accent,
      textColor: '#ffffff',
      fontSize: 30,
      height: 56,
      paddingX: 34,
    });
    createLanguageButton(this, DESIGN_WIDTH - 64, 62, () => this.restartWithState());
    createSoundButton(this, DESIGN_WIDTH - 146, 62);
    this.progressGfx = this.add.graphics();
    this.updateHud();
  }

  protected updateHud(): void {
    this.roundPill?.destroy(true);
    const label = `${t('game.round')} ${digits(this.roundIndex + 1)} ${t('game.of')} ${digits(this.totalRounds)}`;
    this.roundPill = makePill(this, DESIGN_WIDTH / 2, 118, label, {
      fill: COLORS.ink,
      fontSize: 22,
      height: 42,
      paddingX: 24,
    });
    this.drawProgress();
  }

  private drawProgress(): void {
    const g = this.progressGfx;
    if (!g) return;
    g.clear();
    const gap = 26;
    const total = this.totalRounds;
    const width = (total - 1) * gap;
    const startX = DESIGN_WIDTH / 2 - width / 2;
    const y = DESIGN_HEIGHT - 26;
    for (let i = 0; i < total; i += 1) {
      const done = i < this.roundIndex;
      const current = i === this.roundIndex;
      g.fillStyle(done ? COLORS.gold : current ? COLORS.cream : COLORS.ink, done ? 1 : current ? 0.9 : 0.45);
      g.fillCircle(startX + i * gap, y, done ? 8 : 6);
    }
  }

  protected startRound(): void {
    this.locked = false;
    this.answerCards = [];
    this.roundLayer.removeAll(true);
    this.feedback?.destroy();
    this.feedback = undefined;
    this.updateHud();
    this.buildRound();
  }

  protected abstract buildRound(): void;

  protected correct(card: ChunkyCard): void {
    if (this.locked) return;
    this.locked = true;
    sfx.play('correct');
    starBurst(this, card.x, card.y);
    this.drawCheck(card);
    card.pulse(1.09);
    this.answerCards.forEach((answer) => answer.setEnabled(false));
    this.showFeedback(t('game.correct'), true);
    this.time.delayedCall(950, () => this.advance());
  }

  protected wrong(card: ChunkyCard): void {
    if (this.locked) return;
    this.mistakes += 1;
    sfx.play('wrong');
    card.shake();
    this.showFeedback(t('game.wrong'), false);
  }

  private drawCheck(card: ChunkyCard): void {
    const badge = this.add.graphics();
    badge.fillStyle(0x2f7d33, 1);
    badge.fillCircle(card.cardWidth / 2 - 18, -card.cardHeight / 2 + 18, 22);
    badge.lineStyle(7, 0xffffff, 1);
    badge.beginPath();
    badge.moveTo(card.cardWidth / 2 - 29, -card.cardHeight / 2 + 18);
    badge.lineTo(card.cardWidth / 2 - 21, -card.cardHeight / 2 + 27);
    badge.lineTo(card.cardWidth / 2 - 6, -card.cardHeight / 2 + 8);
    badge.strokePath();
    card.content.add(badge);
  }

  protected showFeedback(message: string, good: boolean): void {
    this.feedback?.destroy();
    this.feedback = this.add
      .text(DESIGN_WIDTH / 2, this.feedbackY, message, {
        ...textStyle(32, good ? '#d6ffc9' : '#ffd0c2'),
        stroke: '#06263a',
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setDepth(600);
    this.feedback.setAlpha(0);
    this.tweens.add({ targets: this.feedback, alpha: 1, y: this.feedbackY - 8, duration: 160 });
  }

  private advance(): void {
    this.roundIndex += 1;
    if (this.roundIndex >= this.totalRounds) {
      this.finish();
    } else {
      this.startRound();
    }
  }

  protected extraSubtitle(): string | undefined {
    return undefined;
  }

  protected finish(): void {
    const stars = starsForMistakes(this.mistakes);
    recordResult(this.islandId, stars);
    sfx.play('fanfare');
    this.locked = true;
    this.drawProgress();
    const subtitleParts = [t('game.islandDone', { island: t(this.islandNameKey) })];
    const extra = this.extraSubtitle();
    if (extra) subtitleParts.push(extra);
    celebrate(this, {
      title: stars === 3 ? t('game.perfect') : t('game.wellDone'),
      subtitle: subtitleParts.join(' — '),
      stars,
      starsLabel: t('game.starsEarned'),
      primaryLabel: t('game.backToMap'),
      onPrimary: () => this.goMap(),
      secondaryLabel: t('game.playAgain'),
      onSecondary: () => this.scene.restart({}),
    });
  }

  protected goMap(): void {
    sfx.play('click');
    this.cameras.main.fadeOut(200, 4, 18, 31);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start(SCENE_KEYS.map);
    });
  }

  protected restartWithState(): void {
    this.scene.restart({ round: this.roundIndex, mistakes: this.mistakes });
  }

  protected makePromptPanel(text: string, y = 210): ChunkyCard {
    const panel = new ChunkyCard(this, {
      x: DESIGN_WIDTH / 2,
      y,
      width: 980,
      height: 116,
      fill: COLORS.cream,
      interactive: false,
      track: false,
    });
    const label = this.add.text(0, -4, text, textStyle(32, hex(COLORS.ink))).setOrigin(0.5);
    panel.content.add(label);
    this.roundLayer.add(panel);
    return panel;
  }
}
