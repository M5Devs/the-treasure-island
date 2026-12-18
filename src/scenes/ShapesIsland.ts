import Phaser from 'phaser';
import { DESIGN_WIDTH, ROUNDS, SCENE_KEYS } from '../config/game';
import { QuizScene, type QuizCarry } from './QuizScene';
import { SHAPES, type ShapeId } from '../core/shapes';
import { createShapeArt } from '../gfx/shapes';
import { ChunkyCard } from '../ui/card';
import { COLORS, hex } from '../ui/theme';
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
  protected readonly totalRounds = ROUNDS.shapes;
  protected readonly accent = COLORS.purple;

  private queue: ShapeId[] = [];
  private piecesGfx?: Phaser.GameObjects.Graphics;

  constructor() {
    super(SCENE_KEYS.shapes);
  }

  override create(data?: QuizCarry): void {
    this.queue = Phaser.Utils.Array.Shuffle([...SHAPES, ...SHAPES]).slice(0, this.totalRounds);
    this.feedbackY = 452;
    this.piecesGfx = undefined;
    super.create(data);
  }

  protected override updateHud(): void {
    super.updateHud();
    this.drawPieces();
  }

  private drawPieces(): void {
    if (!this.piecesGfx) {
      this.piecesGfx = this.add.graphics().setDepth(5);
      this.add
        .text(DESIGN_WIDTH / 2, 316, t('game.treasurePieces'), textStyle(18, '#dff0f7'))
        .setOrigin(0.5)
        .setDepth(5);
    }
    const g = this.piecesGfx;
    g.clear();
    const gap = 40;
    const startX = DESIGN_WIDTH / 2 - ((this.totalRounds - 1) * gap) / 2;
    for (let i = 0; i < this.totalRounds; i += 1) {
      const x = startX + i * gap;
      const y = 352;
      const filled = i < this.roundIndex;
      g.fillStyle(filled ? COLORS.gold : COLORS.inkSoft, filled ? 1 : 0.5);
      g.fillPoints(
        [
          new Phaser.Geom.Point(x, y - 13),
          new Phaser.Geom.Point(x + 11, y),
          new Phaser.Geom.Point(x, y + 13),
          new Phaser.Geom.Point(x - 11, y),
        ],
        true,
      );
      if (filled) {
        g.fillStyle(COLORS.goldLight, 0.9);
        g.fillTriangle(x, y - 11, x + 7, y, x, y + 2);
      }
    }
  }

  protected buildRound(): void {
    const target = this.queue[this.roundIndex] ?? 'circle';
    const nameKey = `shape.${target}` as TKey;
    this.data.set('tiAnswer', target);

    const panel = this.makePromptPanel(t('game.findShape', { shape: t(nameKey) }), 240);
    const preview = createShapeArt(this, target, 42, SHAPE_COLORS[target]);
    preview.setPosition(390, -4);
    panel.content.add(preview);

    const others = Phaser.Utils.Array.Shuffle(SHAPES.filter((shape) => shape !== target)).slice(0, 2);
    const options = Phaser.Utils.Array.Shuffle([target, ...others]);
    const xs = [-240, 0, 240];

    options.forEach((option, index) => {
      const card = new ChunkyCard(this, {
        x: DESIGN_WIDTH / 2 + xs[index],
        y: 572,
        width: 176,
        height: 176,
        fill: COLORS.cream,
        name: `answer:${option}`,
        onClick: () => {
          if (option === target) this.correct(card);
          else this.wrong(card);
        },
      });
      const art = createShapeArt(this, option, 52, SHAPE_COLORS[option]);
      art.setPosition(0, -14);
      const label = this.add
        .text(0, 62, t(`shape.${option}` as TKey), textStyle(20, hex(COLORS.inkSoft)))
        .setOrigin(0.5);
      card.content.add([art, label]);
      this.answerCards.push(card);
      this.roundLayer.add(card);
    });
  }

  protected override extraSubtitle(): string {
    return t('game.pieceEarned');
  }
}
