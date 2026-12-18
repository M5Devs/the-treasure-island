import Phaser from 'phaser';
import { DESIGN_WIDTH, ROUNDS, SCENE_KEYS } from '../config/game';
import { QuizScene, type QuizCarry } from './QuizScene';
import { LETTER_ITEMS, type LetterItem } from '../core/letters';
import { ChunkyCard } from '../ui/card';
import { COLORS, hex } from '../ui/theme';
import { getLang, t, textStyle } from '../i18n';

export class LettersIsland extends QuizScene {
  protected readonly islandId = 'letters' as const;
  protected readonly islandNameKey = 'island.letters.name' as const;
  protected readonly totalRounds = ROUNDS.letters;
  protected readonly accent = COLORS.green;

  private queue: LetterItem[] = [];

  constructor() {
    super(SCENE_KEYS.letters);
  }

  override create(data?: QuizCarry): void {
    this.queue = Phaser.Utils.Array.Shuffle([...LETTER_ITEMS]).slice(0, this.totalRounds);
    this.feedbackY = 442;
    super.create(data);
  }

  protected buildRound(): void {
    const target = this.queue[this.roundIndex] ?? LETTER_ITEMS[0];
    const lang = getLang();
    const word = lang === 'ar' ? target.arWord : target.enWord;
    this.data.set('tiAnswer', lang === 'ar' ? target.ar : target.en);

    this.makePromptPanel(t('game.findLetter'), 196);

    const wordCard = new ChunkyCard(this, {
      x: DESIGN_WIDTH / 2,
      y: 330,
      width: 640,
      height: 136,
      fill: COLORS.sand,
      interactive: false,
      track: false,
    });
    const caption = this.add
      .text(0, -40, t('game.example'), textStyle(20, hex(COLORS.sandShadow)))
      .setOrigin(0.5);
    const wordLabel = this.add
      .text(0, 16, word, textStyle(56, hex(COLORS.ink), { rtl: lang === 'ar' }))
      .setOrigin(0.5);
    wordCard.content.add([caption, wordLabel]);
    this.roundLayer.add(wordCard);

    const distractors = Phaser.Utils.Array.Shuffle(
      LETTER_ITEMS.filter((item) => item.ar !== target.ar),
    ).slice(0, 2);
    const options = Phaser.Utils.Array.Shuffle([target, ...distractors]);
    const xs = [-260, 0, 260];

    options.forEach((option, index) => {
      const optionGlyph = lang === 'ar' ? option.ar : option.en;
      const card = new ChunkyCard(this, {
        x: DESIGN_WIDTH / 2 + xs[index],
        y: 558,
        width: 200,
        height: 190,
        fill: COLORS.cream,
        name: `answer:${optionGlyph}`,
        onClick: () => {
          if (option.ar === target.ar) this.correct(card);
          else this.wrong(card);
        },
      });
      const label = this.add
        .text(0, -4, optionGlyph, textStyle(optionGlyph.length > 1 ? 84 : 104, hex(COLORS.ink)))
        .setOrigin(0.5);
      card.content.add(label);
      this.answerCards.push(card);
      this.roundLayer.add(card);
    });
  }
}
