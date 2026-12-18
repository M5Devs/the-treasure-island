import Phaser from 'phaser';
import { DESIGN_WIDTH, ROUNDS, SCENE_KEYS } from '../config/game';
import { QuizScene } from './QuizScene';
import { pickRounds, shapesFor, type ShapeEntry } from '../data/schema';
import { SHAPES, type ShapeId } from '../core/shapes';
import { createShapeArt } from '../gfx/shapes';
import { ChunkyCard } from '../ui/card';
import { COLORS, hex } from '../ui/theme';
import { choiceCount, getDifficulty, roundsFor } from '../core/settings';
import { t, textStyle, type TKey } from '../i18n';

const SHAPE_COLORS: Record<ShapeId, number> = {
  circle: 0x2f80ed,
  triangle: 0x4caf50,
  square: 0xe4572e,
  star: 0xffc93c,
  diamond: 0x8e6bd8,
};

export class ShapesIsland extends QuizScene {
  protected readonly islandId = 'shapes' as const;
  protected readonly islandNameKey = 'island.shapes.name' as const;
  protected readonly accent = COLORS.purple;

  private queue: ShapeEntry[] = [];

  constructor() {
    super(SCENE_KEYS.shapes);
  }

  protected override prepare(): void {
    const difficulty = getDifficulty();
    const all = shapesFor(difficulty);
    const kind = this.stage === 1 ? 'match' : this.stage === 2 ? 'find' : 'pattern';
    const pool = all.filter((item) => item.kind === kind);
    const fallback = pool.length > 0 ? pool : all;
    this.queue = pickRounds(fallback, Math.min(roundsFor(ROUNDS.shapes), fallback.length), `shapes-${this.stage}-${difficulty}`);
    this.feedbackY = 452;
  }

  protected get totalRounds(): number {
    return Math.max(1, this.queue.length);
  }

  protected override buildRound(): void {
    const index = Math.min(this.roundIndex, this.queue.length - 1);
    const item = this.queue[index];
    if (!item) return;
    if (item.kind === 'pattern') this.buildPattern(item);
    else if (item.kind === 'match') this.buildMatch(item);
    else this.buildFind(item);
  }

  private shapeName(shape: ShapeId): string {
    return t(`shape.${shape}` as TKey);
  }

  private buildMatch(item: ShapeEntry): void {
    this.data.set('tiAnswer', item.shape);
    this.makePromptPanel(t('game.matchShape'), 190);

    const reference = new ChunkyCard(this, {
      x: DESIGN_WIDTH / 2,
      y: 336,
      width: 260,
      height: 210,
      fill: COLORS.cream,
      interactive: false,
      track: false,
    });
    const art = createShapeArt(this, item.shape, 64, SHAPE_COLORS[item.shape]);
    reference.content.add(art);
    this.roundLayer.add(reference);

    this.layoutShapeOptions(item.shape, 572);
  }

  private buildFind(item: ShapeEntry): void {
    this.data.set('tiAnswer', item.shape);
    const panel = this.makePromptPanel(t('game.findShape', { shape: this.shapeName(item.shape) }), 210);
    const preview = createShapeArt(this, item.shape, 38, SHAPE_COLORS[item.shape]);
    preview.setPosition(400, -4);
    panel.content.add(preview);

    this.layoutShapeOptions(item.shape, 566);
  }

  private buildPattern(item: ShapeEntry): void {
    const answer = item.answer ?? item.pattern?.[0] ?? 'circle';
    this.data.set('tiAnswer', answer);
    this.makePromptPanel(t('game.patternPrompt'), 186);

    const pattern = item.pattern ?? [answer];
    const step = 96;
    const total = pattern.length + 1;
    const startX = DESIGN_WIDTH / 2 - ((total - 1) * step) / 2;

    pattern.forEach((shape, index) => {
      const art = createShapeArt(this, shape, 34, SHAPE_COLORS[shape]);
      art.setPosition(startX + index * step, 342);
      this.roundLayer.add(art);
    });

    const question = new ChunkyCard(this, {
      x: startX + pattern.length * step,
      y: 342,
      width: 82,
      height: 82,
      fill: COLORS.gold,
      interactive: false,
      track: false,
      name: 'pattern:next',
    });
    const mark = this.add.text(0, -4, '؟', textStyle(46, hex(COLORS.ink))).setOrigin(0.5);
    question.content.add(mark);
    this.roundLayer.add(question);

    this.layoutShapeOptions(answer, 560);
  }

  private layoutShapeOptions(correct: ShapeId, y: number): void {
    const others = Phaser.Utils.Array.Shuffle(SHAPES.filter((shape) => shape !== correct)).slice(0, choiceCount() - 1);
    const options = Phaser.Utils.Array.Shuffle([correct, ...others]);
    const spacing = 190;
    const startX = DESIGN_WIDTH / 2 - ((options.length - 1) * spacing) / 2;

    options.forEach((option, index) => {
      const card = new ChunkyCard(this, {
        x: startX + index * spacing,
        y,
        width: 158,
        height: 158,
        fill: COLORS.cream,
        name: `answer:${option}`,
        onClick: () => {
          if (option === correct) this.correct(card);
          else this.wrong(card);
        },
      });
      const art = createShapeArt(this, option, 46, SHAPE_COLORS[option]);
      art.setPosition(0, -14);
      const label = this.add
        .text(0, 56, this.shapeName(option), textStyle(17, hex(COLORS.inkSoft)))
        .setOrigin(0.5);
      card.content.add([art, label]);
      this.answerCards.push(card);
      this.roundLayer.add(card);
    });
  }
}
