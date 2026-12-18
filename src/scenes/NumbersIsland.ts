import Phaser from 'phaser';
import { DESIGN_WIDTH, ROUNDS, SCENE_KEYS } from '../config/game';
import { QuizScene, type QuizCarry } from './QuizScene';
import { ChunkyCard } from '../ui/card';
import { createCoin, createGem } from '../gfx/coins';
import { COLORS, hex } from '../ui/theme';
import { digits, getLang, t, textStyle } from '../i18n';

interface NumberRound {
  count: number;
  gem: boolean;
}

export class NumbersIsland extends QuizScene {
  protected readonly islandId = 'numbers' as const;
  protected readonly islandNameKey = 'island.numbers.name' as const;
  protected readonly totalRounds = ROUNDS.numbers;
  protected readonly accent = COLORS.blue;

  private queue: NumberRound[] = [];

  constructor() {
    super(SCENE_KEYS.numbers);
  }

  override create(data?: QuizCarry): void {
    this.queue = [];
    const counts = Phaser.Utils.Array.Shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, this.totalRounds);
    counts.forEach((count, index) => this.queue.push({ count, gem: index % 2 === 1 }));
    this.feedbackY = 500;
    super.create(data);
  }

  protected buildRound(): void {
    const round = this.queue[this.roundIndex] ?? { count: 3, gem: false };
    const lang = getLang();
    this.data.set('tiAnswer', String(round.count));

    this.makePromptPanel(t('game.countItems'), 196);

    const tray = new ChunkyCard(this, {
      x: DESIGN_WIDTH / 2,
      y: 378,
      width: 900,
      height: 200,
      fill: COLORS.cream,
      interactive: false,
      track: false,
    });
    this.roundLayer.add(tray);

    const perRow = round.count <= 4 ? round.count : Math.ceil(round.count / 2);
    const rows = Math.ceil(round.count / perRow);
    const spacingX = 132;
    const spacingY = 84;
    for (let i = 0; i < round.count; i += 1) {
      const row = Math.floor(i / perRow);
      const column = i % perRow;
      const itemsInRow = Math.min(perRow, round.count - row * perRow);
      const x = (column - (itemsInRow - 1) / 2) * spacingX;
      const y = (row - (rows - 1) / 2) * spacingY;
      const item = round.gem
        ? createGem(this, 42, 0x4fd6c8)
        : createCoin(this, 42);
      item.setPosition(x, y);
      item.setScale(0);
      tray.content.add(item);
      this.tweens.add({
        targets: item,
        scaleX: 1,
        scaleY: 1,
        duration: 260,
        delay: 90 + i * 70,
        ease: 'Back.Out',
      });
    }

    const distractors = new Set<number>();
    while (distractors.size < 2) {
      const candidate = Phaser.Math.Between(1, 10);
      if (candidate !== round.count) distractors.add(candidate);
    }
    const options = Phaser.Utils.Array.Shuffle([round.count, ...distractors]);
    const xs = [-200, 0, 200];

    options.forEach((option, index) => {
      const card = new ChunkyCard(this, {
        x: DESIGN_WIDTH / 2 + xs[index],
        y: 590,
        width: 150,
        height: 140,
        fill: COLORS.cream,
        name: `answer:${option}`,
        onClick: () => {
          if (option === round.count) this.correct(card);
          else this.wrong(card);
        },
      });
      const label = this.add
        .text(0, -4, digits(option, lang), textStyle(64, hex(COLORS.ink), { rtl: lang === 'ar' }))
        .setOrigin(0.5);
      card.content.add(label);
      this.answerCards.push(card);
      this.roundLayer.add(card);
    });
  }
}
