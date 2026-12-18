import { DESIGN_WIDTH, ROUNDS, SCENE_KEYS } from '../config/game';
import { QuizScene } from './QuizScene';
import { LETTERS, lettersFor, pickRounds, shuffle, makeRng, type LetterEntry } from '../data/schema';
import { ChunkyCard } from '../ui/card';
import { COLORS, hex } from '../ui/theme';
import { choiceCount, getDifficulty, roundsFor } from '../core/settings';
import { getLang, t, textStyle, type Lang } from '../i18n';

export class LettersIsland extends QuizScene {
  protected readonly islandId = 'letters' as const;
  protected readonly islandNameKey = 'island.letters.name' as const;
  protected readonly accent = COLORS.green;

  private queue: LetterEntry[] = [];
  private pool: LetterEntry[] = [];
  private lang: Lang = 'ar';

  constructor() {
    super(SCENE_KEYS.letters);
  }

  protected override prepare(): void {
    this.lang = getLang();
    const difficulty = getDifficulty();
    this.pool =
      this.stage === 1
        ? LETTERS.filter((item) => item.lang === this.lang)
        : lettersFor(this.lang, difficulty);
    const count = Math.min(roundsFor(ROUNDS.letters), this.pool.length);
    this.queue = pickRounds(this.pool, count, `letters-${this.stage}-${difficulty}-${this.lang}`);
    this.feedbackY = 438;
  }

  protected get totalRounds(): number {
    return Math.max(1, this.queue.length);
  }

  protected override buildRound(): void {
    const index = Math.min(this.roundIndex, this.queue.length - 1);
    const target = this.queue[index];
    if (!target) return;
    if (this.stage === 1) this.buildMatch(target);
    else if (this.stage === 2) this.buildFirstLetter(target);
    else this.buildWordFromClue(target);
  }

  private distractors(target: LetterEntry): LetterEntry[] {
    const rng = makeRng(`letters-${this.stage}-${this.roundIndex}-${target.id}`);
    const others = this.pool.filter((item) => item.id !== target.id && item.letter !== target.letter);
    return shuffle(others, rng).slice(0, choiceCount() - 1);
  }

  /** Stage 1 — tap the letter that looks exactly like the big one. */
  private buildMatch(target: LetterEntry): void {
    this.data.set('tiAnswer', target.letter);
    this.makePromptPanel(t('game.matchLetter'), 196);

    const reference = new ChunkyCard(this, {
      x: DESIGN_WIDTH / 2,
      y: 330,
      width: 300,
      height: 176,
      fill: COLORS.cream,
      interactive: false,
      track: false,
    });
    const big = this.add
      .text(0, -4, target.letter, textStyle(104, hex(COLORS.ink), { rtl: this.lang === 'ar' }))
      .setOrigin(0.5);
    reference.content.add(big);
    this.roundLayer.add(reference);

    const options = shuffle([target, ...this.distractors(target)], makeRng(`match-${target.id}-${this.roundIndex}`));
    this.layoutLetterOptions(options, target.letter);
  }

  /** Stage 2 — which letter does the word start with? */
  private buildFirstLetter(target: LetterEntry): void {
    this.data.set('tiAnswer', target.letter);
    this.makePromptPanel(t('game.findLetter'), 196);

    const wordCard = new ChunkyCard(this, {
      x: DESIGN_WIDTH / 2,
      y: 330,
      width: 620,
      height: 168,
      fill: COLORS.sand,
      interactive: false,
      track: false,
    });
    const emoji = this.add.text(-220, 0, target.emoji, { fontSize: '64px' }).setOrigin(0.5);
    const word = this.add
      .text(24, 0, target.word, textStyle(52, hex(COLORS.ink), { rtl: this.lang === 'ar' }))
      .setOrigin(0.5);
    wordCard.content.add([emoji, word]);
    this.roundLayer.add(wordCard);

    const options = shuffle(
      [target, ...this.distractors(target)],
      makeRng(`first-${target.id}-${this.roundIndex}`),
    );
    this.layoutLetterOptions(options, target.letter);
  }

  private layoutLetterOptions(options: LetterEntry[], correctLetter: string): void {
    const spacing = 190;
    const startX = DESIGN_WIDTH / 2 - ((options.length - 1) * spacing) / 2;
    options.forEach((option, index) => {
      const card = new ChunkyCard(this, {
        x: startX + index * spacing,
        y: 560,
        width: 150,
        height: 150,
        fill: COLORS.cream,
        name: `answer:${option.letter}`,
        onClick: () => {
          if (option.letter === correctLetter) this.correct(card);
          else this.wrong(card);
        },
      });
      const label = this.add
        .text(0, -4, option.letter, textStyle(option.letter.length > 1 ? 62 : 76, hex(COLORS.ink), { rtl: this.lang === 'ar' }))
        .setOrigin(0.5);
      card.content.add(label);
      this.answerCards.push(card);
      this.roundLayer.add(card);
    });
  }

  /** Stage 3 — the emoji + letter are the clue; pick the matching word. */
  private buildWordFromClue(target: LetterEntry): void {
    this.data.set('tiAnswer', target.word);
    this.makePromptPanel(t('game.pickWord', { letter: target.letter }), 196);

    const clueCard = new ChunkyCard(this, {
      x: DESIGN_WIDTH / 2,
      y: 320,
      width: 380,
      height: 150,
      fill: COLORS.sand,
      interactive: false,
      track: false,
    });
    const emoji = this.add.text(-104, 0, target.emoji, { fontSize: '62px' }).setOrigin(0.5);
    const glyph = this.add
      .text(70, 0, target.letter, textStyle(76, hex(COLORS.ink), { rtl: this.lang === 'ar' }))
      .setOrigin(0.5);
    clueCard.content.add([emoji, glyph]);
    this.roundLayer.add(clueCard);

    const options = shuffle(
      [target, ...this.distractors(target)],
      makeRng(`word-${target.id}-${this.roundIndex}`),
    );
    const spacing = 250;
    const startX = DESIGN_WIDTH / 2 - ((options.length - 1) * spacing) / 2;
    options.forEach((option, index) => {
      const card = new ChunkyCard(this, {
        x: startX + index * spacing,
        y: 556,
        width: 224,
        height: 132,
        fill: COLORS.cream,
        name: `answer:${option.word}`,
        onClick: () => {
          if (option.word === target.word) this.correct(card);
          else this.wrong(card);
        },
      });
      const label = this.add
        .text(0, -4, option.word, textStyle(34, hex(COLORS.ink), { rtl: this.lang === 'ar' }))
        .setOrigin(0.5);
      if (label.width > 196) label.setScale(196 / label.width);
      card.content.add(label);
      this.answerCards.push(card);
      this.roundLayer.add(card);
    });
  }
}
