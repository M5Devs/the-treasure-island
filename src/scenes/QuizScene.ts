import Phaser from 'phaser';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../config/game';
import { starBurst } from '../gfx/particles';
import { ChunkyCard } from '../ui/card';
import { COLORS, hex } from '../ui/theme';
import { digits, t, textStyle } from '../i18n';
import { sfx } from '../core/audio';
import { StageScene, type StageCarry } from './StageScene';

export type QuizCarry = StageCarry;

/**
 * Round-based island: each stage is a sequence of questions, every answer is a
 * big chunky card, and stars are awarded from the number of mistakes.
 */
export abstract class QuizScene extends StageScene {
  protected abstract readonly totalRounds: number;
  protected roundIndex = 0;
  protected answerCards: ChunkyCard[] = [];
  private progressGfx?: Phaser.GameObjects.Graphics;

  override create(data?: QuizCarry): void {
    this.roundIndex = Math.max(0, Math.round(data?.round ?? 0));
    this.answerCards = [];
    this.progressGfx = this.add.graphics().setDepth(5);
    super.create(data);
  }

  protected override carryState(): QuizCarry {
    return { stage: this.stage, round: this.roundIndex, mistakes: this.mistakes };
  }

  protected override hudSubtitle(): string {
    const stage = t('stage.label', { n: digits(this.stage) });
    const round = `${t('game.round')} ${digits(this.roundIndex + 1)} ${t('game.of')} ${digits(this.totalRounds)}`;
    return `${stage} · ${round}`;
  }

  protected override startStage(): void {
    this.startRound();
  }

  protected startRound(): void {
    this.locked = false;
    this.answerCards = [];
    this.roundLayer.removeAll(true);
    this.clearFeedback();
    this.updateHud();
    this.drawProgress();
    this.buildRound();
  }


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

  private advance(): void {
    this.roundIndex += 1;
    if (this.roundIndex >= this.totalRounds) {
      this.completeStage();
    } else {
      this.startRound();
    }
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

  private drawProgress(): void {
    const g = this.progressGfx;
    if (!g) return;
    g.clear();
    const gap = 26;
    const total = Math.max(1, this.totalRounds);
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

  protected makePromptPanel(text: string, y = 210, width = 980): ChunkyCard {
    const panel = new ChunkyCard(this, {
      x: DESIGN_WIDTH / 2,
      y,
      width,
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
