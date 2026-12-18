import Phaser from 'phaser';
import { DESIGN_WIDTH, ROUNDS, SCENE_KEYS } from '../config/game';
import { QuizScene } from './QuizScene';
import { numbersFor, pickRounds, type NumberEntry } from '../data/schema';
import { ChunkyCard } from '../ui/card';
import { createCoin, createGem } from '../gfx/coins';
import { COLORS, hex } from '../ui/theme';
import { choiceCount, getDifficulty, roundsFor } from '../core/settings';
import { digits, getLang, t, textStyle, type Lang } from '../i18n';

export class NumbersIsland extends QuizScene {
  protected readonly islandId = 'numbers' as const;
  protected readonly islandNameKey = 'island.numbers.name' as const;
  protected readonly accent = COLORS.blue;

  private queue: NumberEntry[] = [];
  private lang: Lang = 'ar';

  constructor() {
    super(SCENE_KEYS.numbers);
  }

  protected override prepare(): void {
    this.lang = getLang();
    const difficulty = getDifficulty();
    const all = numbersFor(difficulty);
    const pool =
      this.stage === 1
        ? all.filter((item) => item.kind === 'count')
        : this.stage === 2
          ? all.filter((item) => item.kind === 'missing')
          : all.filter((item) => item.kind === 'add' || item.kind === 'sub');
    const fallback = pool.length > 0 ? pool : all;
    const count = Math.min(roundsFor(ROUNDS.numbers), fallback.length);
    this.queue = pickRounds(fallback, count, `numbers-${this.stage}-${difficulty}`);
    this.feedbackY = 512;
  }

  protected get totalRounds(): number {
    return Math.max(1, this.queue.length);
  }

  protected override buildRound(): void {
    const index = Math.min(this.roundIndex, this.queue.length - 1);
    const item = this.queue[index];
    if (!item) return;
    if (item.kind === 'count') this.buildCount(item);
    else if (item.kind === 'missing') this.buildMissing(item);
    else this.buildMath(item);
  }

  private buildCount(item: NumberEntry): void {
    const count = item.count ?? 3;
    this.data.set('tiAnswer', String(count));
    this.makePromptPanel(t('game.countItems'), 196);

    const tray = new ChunkyCard(this, {
      x: DESIGN_WIDTH / 2,
      y: 372,
      width: 900,
      height: 196,
      fill: COLORS.cream,
      interactive: false,
      track: false,
    });
    this.roundLayer.add(tray);

    const perRow = count <= 4 ? count : Math.ceil(count / 2);
    const rows = Math.ceil(count / perRow);
    const spacingX = 124;
    const spacingY = 82;
    for (let i = 0; i < count; i += 1) {
      const row = Math.floor(i / perRow);
      const column = i % perRow;
      const itemsInRow = Math.min(perRow, count - row * perRow);
      const x = (column - (itemsInRow - 1) / 2) * spacingX;
      const y = (row - (rows - 1) / 2) * spacingY;
      const item2 = item.item === 'gem' ? createGem(this, 40, 0x4fd6c8) : createCoin(this, 40);
      item2.setPosition(x, y);
      item2.setScale(0);
      tray.content.add(item2);
      this.tweens.add({
        targets: item2,
        scaleX: 1,
        scaleY: 1,
        duration: 260,
        delay: 80 + i * 60,
        ease: 'Back.Out',
      });
    }

    this.layoutNumberOptions(count, 566, 150, 138);
  }

  private buildMissing(item: NumberEntry): void {
    const start = item.start ?? 1;
    const step = item.step ?? 1;
    const length = item.length ?? 5;
    const missingIndex = item.index ?? 2;
    const missing = start + missingIndex * step;
    this.data.set('tiAnswer', String(missing));
    this.makePromptPanel(t('game.missingNumber'), 190);

    const boxWidth = 96;
    const spacing = 112;
    const totalWidth = (length - 1) * spacing;
    const startX = DESIGN_WIDTH / 2 - totalWidth / 2;
    for (let i = 0; i < length; i += 1) {
      const value = start + i * step;
      const isMissing = i === missingIndex;
      const box = new ChunkyCard(this, {
        x: startX + i * spacing,
        y: 352,
        width: boxWidth,
        height: 104,
        fill: isMissing ? COLORS.gold : COLORS.cream,
        interactive: false,
        track: false,
        name: isMissing ? 'missing:box' : `seq:${i}`,
      });
      const label = this.add
        .text(0, -4, isMissing ? '؟' : digits(value, this.lang), textStyle(50, hex(COLORS.ink), { rtl: this.lang === 'ar' }))
        .setOrigin(0.5);
      box.content.add(label);
      this.roundLayer.add(box);
    }

    this.layoutNumberOptions(missing, 560, 148, 138);
  }

  private buildMath(item: NumberEntry): void {
    const a = item.a ?? 2;
    const b = item.b ?? 1;
    const answer = item.kind === 'sub' ? a - b : a + b;
    this.data.set('tiAnswer', String(answer));
    this.makePromptPanel(t('game.mathPrompt'), 190);

    const card = new ChunkyCard(this, {
      x: DESIGN_WIDTH / 2,
      y: 352,
      width: 560,
      height: 168,
      fill: COLORS.cream,
      interactive: false,
      track: false,
    });
    const sign = item.kind === 'sub' ? '−' : '+';
    const equation = this.add
      .text(
        0,
        -4,
        `${digits(a, this.lang)} ${sign} ${digits(b, this.lang)} = ؟`,
        textStyle(66, hex(COLORS.ink), { rtl: this.lang === 'ar' }),
      )
      .setOrigin(0.5);
    card.content.add(equation);
    this.roundLayer.add(card);

    this.layoutNumberOptions(answer, 560, 148, 138);
  }

  private layoutNumberOptions(correct: number, y: number, width: number, height: number): void {
    const values = new Set<number>([correct]);
    const candidates = [correct + 1, correct - 1, correct + 2, correct - 2, correct + 3, correct - 3];
    for (const candidate of candidates) {
      if (values.size >= choiceCount()) break;
      if (candidate >= 0) values.add(candidate);
    }
    let extra = correct + 4;
    while (values.size < choiceCount()) {
      values.add(extra);
      extra += 1;
    }
    const options = Phaser.Utils.Array.Shuffle([...values]);
    const spacing = width + 34;
    const startX = DESIGN_WIDTH / 2 - ((options.length - 1) * spacing) / 2;

    options.forEach((option, index) => {
      const card = new ChunkyCard(this, {
        x: startX + index * spacing,
        y,
        width,
        height,
        fill: COLORS.cream,
        name: `answer:${option}`,
        onClick: () => {
          if (option === correct) this.correct(card);
          else this.wrong(card);
        },
      });
      const label = this.add
        .text(0, -4, digits(option, this.lang), textStyle(58, hex(COLORS.ink), { rtl: this.lang === 'ar' }))
        .setOrigin(0.5);
      card.content.add(label);
      this.answerCards.push(card);
      this.roundLayer.add(card);
    });
  }
}
